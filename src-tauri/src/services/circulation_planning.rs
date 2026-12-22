use crate::domain::validate;
use crate::error::{AppError, AppResult};
use crate::services::{audit, auth::Session, calendar, reservations};
use rusqlite::{params, Connection, OptionalExtension, TransactionBehavior};
use serde::{Deserialize, Serialize};

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
pub struct Course {
    id: i64,
    name: String,
    loan_days: i64,
    archived: bool,
    copies: Vec<CourseCopy>,
}

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
pub struct CourseCopy {
    item_id: i64,
    barcode: String,
    title: String,
}

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
pub struct Booking {
    id: i64,
    barcode: String,
    title: String,
    member: String,
    starts_on: String,
    ends_on: String,
}

#[derive(Deserialize)]
#[serde(
    tag = "action",
    rename_all = "camelCase",
    rename_all_fields = "camelCase"
)]
pub enum PlanningChange {
    SaveCourse {
        id: Option<i64>,
        name: String,
        loan_days: i64,
    },
    AddCopy {
        course_id: i64,
        barcode: String,
    },
    RemoveCopy {
        course_id: i64,
        item_id: i64,
    },
    ArchiveCourse {
        id: i64,
        archived: bool,
    },
    Book {
        barcode: String,
        member_number: String,
        starts_on: String,
        ends_on: String,
    },
    CancelBooking {
        id: i64,
    },
}

pub fn courses(conn: &Connection) -> AppResult<Vec<Course>> {
    let mut query = conn.prepare("SELECT id,name,loan_days,archived_at IS NOT NULL FROM course_reserves ORDER BY archived_at IS NOT NULL,name,id")?;
    let mut courses = query
        .query_map([], |row| {
            Ok(Course {
                id: row.get(0)?,
                name: row.get(1)?,
                loan_days: row.get(2)?,
                archived: row.get(3)?,
                copies: Vec::new(),
            })
        })?
        .collect::<Result<Vec<_>, _>>()?;
    let mut copies = conn.prepare(
        "SELECT i.id,i.barcode,r.title FROM course_reserve_copies c
         JOIN physical_items i ON i.id=c.item_id JOIN bibliographic_records r ON r.id=i.record_id
         WHERE c.course_id=?1 ORDER BY r.title,i.id",
    )?;
    for course in &mut courses {
        course.copies = copies
            .query_map([course.id], |row| {
                Ok(CourseCopy {
                    item_id: row.get(0)?,
                    barcode: row.get(1)?,
                    title: row.get(2)?,
                })
            })?
            .collect::<Result<Vec<_>, _>>()?;
    }
    Ok(courses)
}

pub fn bookings(conn: &Connection) -> AppResult<Vec<Booking>> {
    let mut query = conn.prepare(
        "SELECT b.id,i.barcode,r.title,m.name,b.starts_on,b.ends_on
         FROM copy_bookings b JOIN physical_items i ON i.id=b.item_id
         JOIN bibliographic_records r ON r.id=i.record_id JOIN members m ON m.id=b.member_id
         WHERE b.cancelled_at IS NULL AND b.ends_on >= date('now','localtime')
         ORDER BY b.starts_on,b.id",
    )?;
    let rows = query
        .query_map([], |row| {
            Ok(Booking {
                id: row.get(0)?,
                barcode: row.get(1)?,
                title: row.get(2)?,
                member: row.get(3)?,
                starts_on: row.get(4)?,
                ends_on: row.get(5)?,
            })
        })?
        .collect::<Result<Vec<_>, _>>()?;
    Ok(rows)
}

pub fn change(conn: &mut Connection, actor: &Session, input: PlanningChange) -> AppResult<()> {
    let tx = conn.transaction_with_behavior(TransactionBehavior::Immediate)?;
    let actor = crate::services::auth::refresh_session(&tx, actor)?;
    let (action, entity, id, summary) = match input {
        PlanningChange::SaveCourse {
            id,
            name,
            loan_days,
        } => {
            actor.require("catalogue.write")?;
            let name = validate::required("Course name", &name, 120)?;
            if !(1..=30).contains(&loan_days) {
                return Err(AppError::Validation(
                    "Enter a loan period from 1 to 30 days.".into(),
                ));
            }
            if tx.query_row(
                "SELECT EXISTS(SELECT 1 FROM course_reserves
                WHERE name=?1 AND (?2 IS NULL OR id<>?2))",
                params![name, id],
                |r| r.get::<_, bool>(0),
            )? {
                return Err(AppError::Conflict("A course already has that name.".into()));
            }
            let id = if let Some(id) = id {
                if tx.execute(
                    "UPDATE course_reserves SET name=?1,loan_days=?2 WHERE id=?3",
                    params![name, loan_days, id],
                )? == 0
                {
                    return Err(AppError::NotFound("Course not found.".into()));
                }
                id
            } else {
                tx.execute(
                    "INSERT INTO course_reserves(name,loan_days) VALUES(?1,?2)",
                    params![name, loan_days],
                )?;
                tx.last_insert_rowid()
            };
            (
                "course.reserve.save",
                "course_reserve",
                id,
                format!("{name}, {loan_days} loan days"),
            )
        }
        PlanningChange::AddCopy { course_id, barcode } => {
            actor.require("catalogue.write")?;
            let item_id = reservations::copy_id(&tx, &barcode)?;
            let inserted = tx.execute(
                "INSERT OR IGNORE INTO course_reserve_copies(course_id,item_id)
                SELECT c.id,i.id FROM course_reserves c CROSS JOIN physical_items i
                JOIN bibliographic_records r ON r.id=i.record_id
                WHERE c.id=?1 AND i.id=?2 AND i.status<>'withdrawn' AND r.archived_at IS NULL",
                params![course_id, item_id],
            )?;
            if inserted == 0 {
                return Err(AppError::Conflict(
                    "The copy is inactive, already on this course list, or the course is missing."
                        .into(),
                ));
            }
            (
                "course.reserve.add_copy",
                "course_reserve",
                course_id,
                format!("Added copy {item_id}"),
            )
        }
        PlanningChange::RemoveCopy { course_id, item_id } => {
            actor.require("catalogue.write")?;
            if tx.execute(
                "DELETE FROM course_reserve_copies WHERE course_id=?1 AND item_id=?2",
                params![course_id, item_id],
            )? == 0
            {
                return Err(AppError::NotFound(
                    "This copy is no longer on the course list.".into(),
                ));
            }
            (
                "course.reserve.remove_copy",
                "course_reserve",
                course_id,
                format!("Removed copy {item_id}"),
            )
        }
        PlanningChange::ArchiveCourse { id, archived } => {
            actor.require("catalogue.write")?;
            if tx.execute("UPDATE course_reserves SET archived_at=CASE WHEN ?2 THEN strftime('%Y-%m-%dT%H:%M:%SZ','now') END
                WHERE id=?1 AND (archived_at IS NOT NULL)<>?2", params![id,archived])? == 0 {
                return Err(AppError::Conflict("The course is missing or its status has already changed.".into()));
            }
            (
                "course.reserve.status",
                "course_reserve",
                id,
                if archived {
                    "Archived course"
                } else {
                    "Reactivated course"
                }
                .into(),
            )
        }
        PlanningChange::Book {
            barcode,
            member_number,
            starts_on,
            ends_on,
        } => {
            actor.require("circulation.issue")?;
            let number = validate::required("Member number", &member_number, 64)?;
            let start = validate::date("Start date", &starts_on)?;
            let end = validate::date("End date", &ends_on)?;
            let today: String = tx.query_row("SELECT date('now','localtime')", [], |r| r.get(0))?;
            if start < today || end < start {
                return Err(AppError::Validation(
                    "Choose dates in order, starting today or later.".into(),
                ));
            }
            if calendar::next_open_date(&tx, &start)? != start
                || calendar::next_open_date(&tx, &end)? != end
            {
                return Err(AppError::Validation(
                    "The booking must start and end on days the library is open.".into(),
                ));
            }
            let item_id = reservations::copy_id(&tx, &barcode)?;
            reservations::refresh_copy(&tx, item_id)?;
            let member_id: i64 = tx.query_row(
                "SELECT m.id FROM members m JOIN member_categories mc ON mc.id=m.category_id
                 JOIN physical_items i ON i.id=?1 JOIN item_categories ic ON ic.id=i.item_category_id
                 JOIN bibliographic_records r ON r.id=i.record_id
                 JOIN circulation_policies p ON p.member_category_id=m.category_id AND p.item_category_id=i.item_category_id
                 WHERE m.member_number=?2 AND m.expires_on>=?3 AND m.archived_at IS NULL
                 AND mc.archived_at IS NULL AND ic.archived_at IS NULL AND r.archived_at IS NULL
                 AND i.status IN ('available','on_loan','reserved_hold')",
                params![item_id,number,end], |r| r.get(0),
            ).optional()?.ok_or_else(|| AppError::Validation("Check the member's expiry, loan rules, and copy availability.".into()))?;
            let blocked: bool = tx.query_row(
                "SELECT EXISTS(SELECT 1 FROM copy_bookings WHERE item_id=?1 AND cancelled_at IS NULL
                    AND starts_on<=?3 AND ends_on>=?2)
                 OR EXISTS(SELECT 1 FROM loans WHERE item_id=?1 AND returned_at IS NULL AND (due_on IS NULL OR due_on>=?2))
                 OR EXISTS(SELECT 1 FROM reservations WHERE item_id=?1 AND status='ready' AND date(expires_at,'localtime')>=?2)",
                params![item_id,start,end], |r| r.get(0),
            )?;
            if blocked {
                return Err(AppError::Conflict(
                    "The dates overlap an existing booking, loan, or ready reservation.".into(),
                ));
            }
            tx.execute("INSERT INTO copy_bookings(item_id,member_id,starts_on,ends_on) VALUES(?1,?2,?3,?4)",
                params![item_id,member_id,start,end])?;
            (
                "booking.place",
                "copy_booking",
                tx.last_insert_rowid(),
                format!("Booked copy {item_id} from {start} to {end}"),
            )
        }
        PlanningChange::CancelBooking { id } => {
            actor.require("circulation.issue")?;
            let item_id: i64 = tx.query_row("UPDATE copy_bookings SET cancelled_at=strftime('%Y-%m-%dT%H:%M:%SZ','now')
                WHERE id=?1 AND cancelled_at IS NULL AND ends_on>=date('now','localtime') RETURNING item_id",
                [id], |r| r.get(0)).optional()?.ok_or_else(|| AppError::NotFound("This booking is no longer active.".into()))?;
            reservations::refresh_copy(&tx, item_id)?;
            (
                "booking.cancel",
                "copy_booking",
                id,
                format!("Cancelled booking for copy {item_id}"),
            )
        }
    };
    audit::record(&tx, Some(&actor), action, entity, Some(id), &summary)?;
    tx.commit()?;
    Ok(())
}

pub fn course_days(conn: &Connection, item: i64) -> AppResult<Option<i64>> {
    Ok(conn.query_row(
        "SELECT min(c.loan_days) FROM course_reserve_copies cr
        JOIN course_reserves c ON c.id=cr.course_id WHERE cr.item_id=?1 AND c.archived_at IS NULL",
        [item],
        |r| r.get(0),
    )?)
}

pub fn booking_due(
    conn: &Connection,
    item: i64,
    member: i64,
    due_on: Option<String>,
) -> AppResult<Option<String>> {
    let upcoming = conn.query_row(
        "SELECT member_id,starts_on,ends_on,starts_on<=date('now','localtime')
         FROM copy_bookings WHERE item_id=?1 AND cancelled_at IS NULL AND ends_on>=date('now','localtime')
         ORDER BY starts_on,id LIMIT 1",
        [item], |r| Ok((r.get::<_,i64>(0)?,r.get::<_,String>(1)?,r.get::<_,String>(2)?,r.get::<_,bool>(3)?)),
    ).optional()?;
    if let Some((owner, start, end, active)) = upcoming {
        if active && owner == member {
            if due_on.as_ref().is_some_and(|due| due <= &end) {
                return Ok(due_on);
            }
            if calendar::next_open_date(conn, &end)? != end {
                return Err(AppError::Conflict(
                    "The booking ends on a closed day. Review the booking dates.".into(),
                ));
            }
            return Ok(Some(end));
        }
        if active || due_on.as_ref().is_none_or(|due| due >= &start) {
            return Err(AppError::Conflict(format!(
                "This loan conflicts with a booking starting {start}."
            )));
        }
    }
    Ok(due_on)
}

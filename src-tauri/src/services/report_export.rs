use crate::error::{AppError, AppResult};
use quick_xml::escape::escape;
use serde::Serialize;
use std::io::{Cursor, Write};

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
pub struct ReportExportFile {
    pub file_name: String,
    pub mime_type: String,
    pub data_base64: String,
}

pub fn export_subtitle(conn: &rusqlite::Connection, subtitle: &str) -> AppResult<String> {
    let library = crate::services::config::library(conn)?
        .map(|library| library.name)
        .unwrap_or_else(|| "Library".into());
    let generated: String =
        conn.query_row("SELECT date('now','localtime')", [], |row| row.get(0))?;
    Ok(format!("{library} | {subtitle} | Generated {generated}"))
}

pub fn generate_xlsx(
    sheet_name: &str,
    subtitle: &str,
    headers: &[String],
    rows: &[Vec<String>],
    alignments: &[String],
    simple: bool,
) -> AppResult<Vec<u8>> {
    let mut all_rows = Vec::with_capacity(rows.len() + 3);
    all_rows.push(vec![sheet_name.to_owned()]);
    all_rows.push(vec![subtitle.to_owned()]);
    all_rows.push(headers.to_vec());
    all_rows.extend_from_slice(rows);

    let mut zip = zip::ZipWriter::new(Cursor::new(Vec::new()));
    let mut part = |name: &str, content: &str| -> AppResult<()> {
        zip.start_file(
            name,
            zip::write::SimpleFileOptions::default()
                .compression_method(zip::CompressionMethod::Deflated),
        )
        .map_err(|e| AppError::Internal(format!("Zip start error: {e}")))?;
        zip.write_all(content.as_bytes())
            .map_err(|e| AppError::Internal(format!("Zip write error: {e}")))
    };

    part(
        "[Content_Types].xml",
        r#"<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/></Types>"#,
    )?;
    part(
        "_rels/.rels",
        r#"<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>"#,
    )?;
    part(
        "xl/workbook.xml",
        r#"<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets><sheet name="Report" sheetId="1" r:id="rId1"/></sheets><definedNames><definedName name="_xlnm.Print_Titles" localSheetId="0">Report!$3:$3</definedName></definedNames></workbook>"#,
    )?;
    part(
        "xl/_rels/workbook.xml.rels",
        r#"<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/><Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>"#,
    )?;

    let (header, stripe) = if simple {
        ("FFE5E5E5", "FFFFFFFF")
    } else {
        ("FFCDE9E5", "FFF0F8F7")
    };
    let mut formats = String::new();
    for fill in [0, 3] {
        for number in [0, 2, 164] {
            formats.push_str(&format!(r#"<xf numFmtId="{number}" fontId="0" fillId="{fill}" borderId="0" xfId="0" applyNumberFormat="1" applyFill="1" applyAlignment="1"><alignment vertical="top" wrapText="1"/></xf>"#));
        }
    }
    part(
        "xl/styles.xml",
        &format!(
            r#"<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><numFmts count="1"><numFmt numFmtId="164" formatCode="yyyy-mm-dd"/></numFmts><fonts count="3"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="17"/><name val="Calibri"/></font><font><b/><sz val="11"/><name val="Calibri"/></font></fonts><fills count="4"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="{header}"/><bgColor indexed="64"/></patternFill></fill><fill><patternFill patternType="solid"><fgColor rgb="{stripe}"/><bgColor indexed="64"/></patternFill></fill></fills><borders count="1"><border/></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="8"><xf numFmtId="0" fontId="1" fillId="0" borderId="0" xfId="0" applyFont="1"/><xf numFmtId="0" fontId="2" fillId="2" borderId="0" xfId="0" applyFont="1" applyFill="1"/>{formats}</cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>"#
        ),
    )?;
    let mut xml = String::from(
        r#"<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetViews><sheetView workbookViewId="0"><pane ySplit="3" topLeftCell="A4" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews><cols>"#,
    );
    for (index, heading) in headers.iter().enumerate() {
        let width = rows
            .iter()
            .filter_map(|row| row.get(index))
            .map(|cell| cell.chars().count())
            .max()
            .unwrap_or(0)
            .max(heading.chars().count())
            .saturating_add(3)
            .clamp(13, 48);
        let column = index + 1;
        xml.push_str(&format!(
            r#"<col min="{column}" max="{column}" width="{width}" customWidth="1"/>"#
        ));
    }
    xml.push_str("</cols><sheetData>");
    for (i, row) in all_rows.iter().enumerate() {
        xml.push_str(&format!("<row r=\"{}\">", i + 1));
        for (j, cell) in row.iter().enumerate() {
            let col = column_name(j);
            let address = format!("{col}{}", i + 1);
            let mut style = if i == 0 {
                0
            } else if i == 2 {
                1
            } else if i > 2 && i % 2 == 0 {
                5
            } else {
                2
            };
            if i > 2 {
                let date_column = headers.get(j).is_some_and(|name| {
                    name == "Date" || name.to_ascii_lowercase().ends_with(" date")
                });
                if date_column && crate::domain::validate::date("Date", cell).is_ok() {
                    xml.push_str(&format!(
                        r#"<c r="{address}" s="{}" t="d"><v>{}T00:00:00</v></c>"#,
                        style + 2,
                        escape(cell.trim())
                    ));
                    continue;
                }
                if alignments
                    .get(j)
                    .is_some_and(|alignment| alignment == "right")
                    && cell.bytes().filter(u8::is_ascii_digit).count() <= 15
                    && cell.parse::<f64>().is_ok_and(f64::is_finite)
                {
                    if cell.contains('.') {
                        style += 1;
                    }
                    xml.push_str(&format!(
                        r#"<c r="{address}" s="{style}"><v>{}</v></c>"#,
                        escape(cell)
                    ));
                    continue;
                }
            }
            xml.push_str(&format!(
                "<c r=\"{address}\" s=\"{style}\" t=\"inlineStr\"><is><t xml:space=\"preserve\">{}</t></is></c>",
                escape(cell)
            ));
        }
        xml.push_str("</row>");
    }
    xml.push_str("</sheetData>");
    if headers.len() > 1 {
        let last = column_name(headers.len() - 1);
        xml.push_str(&format!(r#"<mergeCells count="2"><mergeCell ref="A1:{last}1"/><mergeCell ref="A2:{last}2"/></mergeCells>"#));
    }
    xml.push_str("</worksheet>");
    part("xl/worksheets/sheet1.xml", &xml)?;

    Ok(zip
        .finish()
        .map_err(|e| AppError::Internal(format!("Zip finish error: {e}")))?
        .into_inner())
}

fn column_name(mut index: usize) -> String {
    let mut letters = Vec::new();
    loop {
        letters.push(char::from(b'A' + (index % 26) as u8));
        if index < 26 {
            break;
        }
        index = index / 26 - 1;
    }
    letters.into_iter().rev().collect()
}

fn escape_pdf_str(s: &str) -> String {
    let mut out = String::with_capacity(s.len());
    for c in s.chars() {
        match c {
            '(' => out.push_str("\\("),
            ')' => out.push_str("\\)"),
            '\\' => out.push_str("\\\\"),
            '\r' | '\n' | '\t' => out.push(' '),
            c if (c as u32) >= 32 && (c as u32) <= 126 => out.push(c),
            c if (160..=255).contains(&(c as u32)) => out.push_str(&format!("\\{:03o}", c as u32)),
            '–' => out.push_str("\\226"),
            '—' => out.push_str("\\227"),
            '’' => out.push_str("\\222"),
            _ => out.push('?'),
        }
    }
    out
}

fn wrap_pdf_text(text: &str, width: f32) -> Vec<String> {
    let chars: Vec<_> = text.chars().collect();
    let mut remaining = chars.as_slice();
    let mut lines = Vec::new();
    while !remaining.is_empty() {
        let mut used = 0.0;
        let limit = remaining
            .iter()
            .take_while(|character| {
                used += match character {
                    'W' | 'M' | '—' => 8.5,
                    'w' | 'm' | 'O' | 'Q' => 7.0,
                    'i' | 'l' | 'I' | ' ' | '.' | ',' | ':' | '-' => 3.2,
                    'A'..='Z' => 6.2,
                    _ => 5.2,
                };
                used <= width - 8.0
            })
            .count()
            .max(1);
        let end = if limit < remaining.len() {
            remaining[..limit]
                .iter()
                .rposition(|c| c.is_whitespace())
                .filter(|i| *i > 0)
                .unwrap_or(limit)
        } else {
            limit
        };
        lines.push(remaining[..end].iter().collect());
        remaining = &remaining[end..];
        if let Some(first) = remaining.first() {
            if first.is_whitespace() {
                remaining = &remaining[1..];
            }
        }
    }
    lines
}

pub fn generate_pdf(
    title: &str,
    subtitle: &str,
    headers: &[String],
    rows: &[Vec<String>],
    alignments: &[String],
    simple: bool,
) -> AppResult<Vec<u8>> {
    let landscape = headers.len() > 5;
    let (page_width, page_height) = if landscape {
        (841.89f32, 595.28f32)
    } else {
        (595.28f32, 841.89f32)
    };

    let margin = 36.0f32;
    let available_width = page_width - (margin * 2.0);

    // Calculate column widths
    let num_cols = headers.len().max(1);
    let mut col_lens = Vec::with_capacity(num_cols);
    for c in 0..num_cols {
        let h_len = headers.get(c).map(|h| h.len()).unwrap_or(4);
        let max_data = rows
            .iter()
            .map(|r| r.get(c).map(|s| s.len()).unwrap_or(0))
            .max()
            .unwrap_or(0);
        col_lens.push(h_len.max(max_data).clamp(8, 48));
    }
    let total_len: usize = col_lens.iter().sum::<usize>().max(1);

    let mut col_widths: Vec<f32> = col_lens
        .iter()
        .map(|l| ((*l as f32) / (total_len as f32) * available_width).max(35.0))
        .collect();
    let current_total: f32 = col_widths.iter().sum();
    for w in &mut col_widths {
        *w = (*w / current_total) * available_width;
    }

    let header_lines: Vec<_> = headers
        .iter()
        .zip(&col_widths)
        .map(|(text, width)| wrap_pdf_text(text, *width))
        .collect();
    let line_height = 10.0;
    let header_height =
        header_lines.iter().map(Vec::len).max().unwrap_or(1).max(1) as f32 * line_height + 8.0;
    let first_header_y = page_height - margin - 64.0;
    let next_header_y = page_height - margin - 26.0;
    let mut available = first_header_y - header_height - margin;
    let mut pages = vec![Vec::new()];
    for row in rows {
        let cells: Vec<_> = row
            .iter()
            .zip(&col_widths)
            .map(|(text, width)| wrap_pdf_text(text, *width))
            .collect();
        let line_count = cells.iter().map(Vec::len).max().unwrap_or(1).max(1);
        let total = row.first().is_some_and(|text| {
            text == "Total"
                || matches!(
                    text.as_str(),
                    "All locations" | "All categories" | "All sources"
                )
        });
        for offset in (0..line_count).step_by(20) {
            let lines = (line_count - offset).min(20);
            let height = lines as f32 * line_height + 8.0;
            if height > available {
                pages.push(Vec::new());
                available = next_header_y - header_height - margin;
            }
            available -= height;
            pages.last_mut().expect("page was initialized").push((
                cells
                    .iter()
                    .map(|cell| {
                        cell.iter()
                            .skip(offset)
                            .take(lines)
                            .cloned()
                            .collect::<Vec<_>>()
                    })
                    .collect::<Vec<_>>(),
                height,
                total,
            ));
        }
    }

    let num_pages = pages.len();

    // Build PDF objects
    let mut buf: Vec<u8> = Vec::with_capacity(16384);
    let mut offsets: Vec<usize> = Vec::new();

    // 0-th dummy offset
    offsets.push(0);

    buf.extend_from_slice(b"%PDF-1.4\n%\xE2\xE3\xCF\xD3\n");

    // Obj 1: Catalog
    offsets.push(buf.len());
    buf.extend_from_slice(b"1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n");

    // Obj 2: Pages root
    offsets.push(buf.len());
    let mut kids = String::from("<< /Type /Pages /Kids [");
    for i in 0..num_pages {
        kids.push_str(&format!("{} 0 R ", 5 + i * 2));
    }
    kids.push_str(&format!("] /Count {} >>\nendobj\n", num_pages));
    buf.extend_from_slice(format!("2 0 obj\n{kids}").as_bytes());

    // Obj 3: Font F1 (Helvetica)
    offsets.push(buf.len());
    buf.extend_from_slice(
        b"3 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>\nendobj\n",
    );

    // Obj 4: Font F2 (Helvetica-Bold)
    offsets.push(buf.len());
    buf.extend_from_slice(
        b"4 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>\nendobj\n",
    );

    for (p, page_rows) in pages.iter().enumerate() {
        let page_obj = 5 + p * 2;
        let content_obj = 6 + p * 2;

        // Page Object
        offsets.push(buf.len());
        buf.extend_from_slice(
            format!(
                "{page_obj} 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 {page_width:.2} {page_height:.2}] /Contents {content_obj} 0 R /Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> >>\nendobj\n"
            )
            .as_bytes(),
        );

        // Content stream
        let mut stream = String::with_capacity(4096);

        // Header / title
        if p == 0 {
            let esc_title = escape_pdf_str(title);
            let title_size = if simple { 13 } else { 17 };
            stream.push_str(&format!(
                "BT /F2 {title_size} Tf {margin:.2} {:.2} Td ({esc_title}) Tj ET\n",
                page_height - margin - 14.0
            ));
            for (index, line) in wrap_pdf_text(subtitle, available_width)
                .iter()
                .take(3)
                .enumerate()
            {
                let esc_sub = escape_pdf_str(line);
                stream.push_str(&format!(
                    "BT /F1 8.5 Tf 0.3 0.3 0.3 rg {margin:.2} {:.2} Td ({esc_sub}) Tj 0 0 0 rg ET\n",
                    page_height - margin - 28.0 - index as f32 * line_height
                ));
            }
        } else {
            let esc_title = escape_pdf_str(title);
            stream.push_str(&format!(
                "BT /F2 9.5 Tf 0.3 0.3 0.3 rg {margin:.2} {:.2} Td ({esc_title} - continued) Tj 0 0 0 rg ET\n",
                page_height - margin - 12.0
            ));
        }

        let top = if p == 0 {
            first_header_y
        } else {
            next_header_y
        };
        let header_y = top - header_height;

        // Table header bar
        if !simple {
            stream.push_str(&format!(
                "0.86 0.94 0.93 rg {margin:.2} {header_y:.2} {available_width:.2} {header_height:.2} re f\n"
            ));
        }
        stream.push_str(&format!(
            "0.75 0.78 0.82 RG 0.5 w {margin:.2} {header_y:.2} {available_width:.2} {header_height:.2} re s\n"
        ));

        // Column headers text
        let mut col_x = margin;
        for (c, lines) in header_lines.iter().enumerate() {
            let w = col_widths.get(c).copied().unwrap_or(40.0);
            let align = alignments.get(c).map(|s| s.as_str()).unwrap_or("left");
            for (index, h) in lines.iter().enumerate() {
                let esc_h = escape_pdf_str(h);
                let text_x = if align == "right" {
                    col_x + w - 4.0 - ((h.len() as f32) * 5.0).min(w - 8.0)
                } else {
                    col_x + 4.0
                };
                stream.push_str(&format!(
                    "BT /F2 8.5 Tf 0.1 0.1 0.1 rg {:.2} {:.2} Td ({esc_h}) Tj 0 0 0 rg ET\n",
                    text_x,
                    top - 12.0 - index as f32 * line_height
                ));
            }
            col_x += w;
        }

        // Table rows
        let mut row_y = header_y;
        for (r_idx, (row, row_height, is_total)) in page_rows.iter().enumerate() {
            let row_top = row_y;
            row_y -= row_height;

            if *is_total {
                if !simple {
                    stream.push_str(&format!(
                        "0.90 0.92 0.95 rg {margin:.2} {:.2} {available_width:.2} {row_height:.2} re f\n",
                        row_y
                    ));
                }
                stream.push_str(&format!(
                    "0.65 0.65 0.65 RG 0.75 w {margin:.2} {:.2} m {:.2} {:.2} l S\n",
                    row_y + row_height,
                    margin + available_width,
                    row_y + row_height
                ));
            } else if !simple && r_idx % 2 == 1 {
                stream.push_str(&format!(
                    "0.98 0.98 0.99 rg {margin:.2} {:.2} {available_width:.2} {row_height:.2} re f\n",
                    row_y
                ));
            }

            // Cell bottom border
            stream.push_str(&format!(
                "0.90 0.90 0.90 RG 0.4 w {margin:.2} {:.2} m {:.2} {:.2} l S\n",
                row_y,
                margin + available_width,
                row_y
            ));

            let font = if *is_total {
                "/F2 8.0 Tf"
            } else {
                "/F1 8.0 Tf"
            };
            let mut cell_x = margin;
            for (j, lines) in row.iter().enumerate() {
                let w = col_widths.get(j).copied().unwrap_or(40.0);
                let align = alignments.get(j).map(|s| s.as_str()).unwrap_or("left");
                for (index, cell) in lines.iter().enumerate() {
                    let esc_cell = escape_pdf_str(cell);
                    let text_x = if align == "right" {
                        cell_x + w - 4.0 - ((cell.len() as f32) * 4.4).min(w - 8.0)
                    } else {
                        cell_x + 4.0
                    };
                    stream.push_str(&format!(
                        "BT 0 0 0 rg {font} {:.2} {:.2} Td ({esc_cell}) Tj ET\n",
                        text_x,
                        row_top - 12.0 - index as f32 * line_height
                    ));
                }
                cell_x += w;
            }
        }

        // Footer
        stream.push_str(&format!(
            "BT /F1 7.5 Tf 0.4 0.4 0.4 rg {margin:.2} 18.00 Td (Pusthakam Library Management System) Tj ET\n"
        ));
        let page_text = format!("Page {} of {}", p + 1, num_pages);
        stream.push_str(&format!(
            "BT /F1 7.5 Tf 0.4 0.4 0.4 rg {:.2} 18.00 Td ({page_text}) Tj 0 0 0 rg ET\n",
            page_width - margin - 50.0
        ));

        // Content stream object
        offsets.push(buf.len());
        let stream_bytes = stream.as_bytes();
        buf.extend_from_slice(
            format!(
                "{content_obj} 0 obj\n<< /Length {} >>\nstream\n",
                stream_bytes.len()
            )
            .as_bytes(),
        );
        buf.extend_from_slice(stream_bytes);
        buf.extend_from_slice(b"\nendstream\nendobj\n");
    }

    // Xref
    let startxref = buf.len();
    let num_objects = offsets.len() - 1;
    buf.extend_from_slice(format!("xref\n0 {}\n", num_objects + 1).as_bytes());
    buf.extend_from_slice(b"0000000000 65535 f \r\n");
    for &offset in &offsets[1..] {
        buf.extend_from_slice(format!("{offset:010} 00000 n \r\n").as_bytes());
    }

    // Trailer
    buf.extend_from_slice(
        format!(
            "trailer\n<< /Size {} /Root 1 0 R >>\nstartxref\n{}\n%%EOF\n",
            num_objects + 1,
            startxref
        )
        .as_bytes(),
    );

    Ok(buf)
}

#[cfg(test)]
mod tests {
    use super::*;
    use std::io::Read;

    #[test]
    #[ignore = "requires a directory for exported report samples"]
    fn write_report_review_samples() {
        let dir =
            std::path::PathBuf::from(std::env::var_os("PUSTHAKAM_REPORT_REVIEW_DIR").unwrap());
        let headers = ["Date", "Title", "Currency", "Outstanding"].map(str::to_owned);
        let alignment = ["left", "left", "left", "right"].map(str::to_owned);
        let rows = (0..45).map(|i| vec![
            "2026-12-01".into(),
            format!("Book {} — A long example title about cataloguing, collections and library services", i + 1),
            if i % 2 == 0 { "INR".into() } else { "USD".into() },
            "12.50".into(),
        ]).collect::<Vec<_>>();
        for (name, simple) in [("polished", false), ("simple", true)] {
            let pdf = generate_pdf(
                "Member fines",
                "Sample Library | December 2026",
                &headers,
                &rows,
                &alignment,
                simple,
            )
            .unwrap();
            let workbook = generate_xlsx(
                "Member fines",
                "Sample Library | December 2026",
                &headers,
                &rows,
                &alignment,
                simple,
            )
            .unwrap();
            std::fs::write(dir.join(format!("{name}.pdf")), pdf).unwrap();
            std::fs::write(dir.join(format!("{name}.xlsx")), workbook).unwrap();
        }
    }

    #[test]
    fn test_generate_xlsx() {
        let headers = vec!["Date".into(), "Issued".into(), "Returned".into()];
        let rows = vec![
            vec!["2026-11-18".into(), "10".into(), "8".into()],
            vec!["2026-11-19".into(), "15".into(), "12".into()],
            vec!["Total".into(), "25".into(), "20".into()],
        ];
        let alignments = ["left".into(), "right".into(), "right".into()];
        let bytes =
            generate_xlsx("Activity", "Library", &headers, &rows, &alignments, false).unwrap();
        assert!(bytes.len() > 100);
        // ZIP magic bytes PK\x03\x04
        assert_eq!(&bytes[0..4], b"\x50\x4B\x03\x04");
        let read_part = |bytes, part: &str| {
            let mut zip = zip::ZipArchive::new(Cursor::new(bytes)).unwrap();
            let mut text = String::new();
            zip.by_name(part)
                .unwrap()
                .read_to_string(&mut text)
                .unwrap();
            text
        };
        let simple =
            generate_xlsx("Activity", "Library", &headers, &rows, &alignments, true).unwrap();
        let sheet = read_part(bytes.clone(), "xl/worksheets/sheet1.xml");
        assert_eq!(sheet, read_part(simple.clone(), "xl/worksheets/sheet1.xml"));
        assert!(sheet.contains(r#"<c r="B4" s="2"><v>10</v></c>"#));
        assert!(sheet.contains(r#"<c r="A4" s="4" t="d"><v>2026-11-18T00:00:00</v>"#));
        assert_ne!(
            read_part(bytes, "xl/styles.xml"),
            read_part(simple, "xl/styles.xml")
        );
    }

    #[test]
    fn long_pdf_cells_continue_without_losing_the_end_of_the_title() {
        let rows = vec![
            vec![format!(
                "{} Final marker",
                "A long library title ".repeat(90)
            )];
            12
        ];
        let pdf = generate_pdf("Titles", "Library", &["Title".into()], &rows, &[], false).unwrap();
        let text = String::from_utf8_lossy(&pdf);
        assert!(text.contains("Page 2 of"));
        assert_eq!(text.matches("Final marker").count(), 12);
    }

    #[test]
    fn test_generate_pdf() {
        let headers = vec!["Date".into(), "Issued".into(), "Returned".into()];
        let rows = vec![
            vec!["2026-11-18".into(), "10".into(), "8".into()],
            vec!["2026-11-19".into(), "15".into(), "12".into()],
            vec!["Total".into(), "25".into(), "20".into()],
        ];
        let alignments = vec!["left".into(), "right".into(), "right".into()];
        let bytes_polished = generate_pdf(
            "Circulation Activity",
            "Date range: 2026-11-18 to 2026-11-19",
            &headers,
            &rows,
            &alignments,
            false,
        )
        .unwrap();
        assert!(bytes_polished.starts_with(b"%PDF-1.4"));
        assert!(bytes_polished.ends_with(b"%%EOF\n"));
        let pdf_str = String::from_utf8_lossy(&bytes_polished);
        assert!(pdf_str.contains("Circulation Activity"));
        assert!(pdf_str.contains("2026-11-18 to 2026-11-19"));
        assert!(pdf_str.contains("Page 1 of 1"));
        assert!(pdf_str.contains("BT 0 0 0 rg /F1 8.0"));

        // Also verify simple design mode generates valid PDF without errors
        let bytes_simple = generate_pdf(
            "Circulation Activity",
            "Date range: 2026-11-18 to 2026-11-19",
            &headers,
            &rows,
            &alignments,
            true,
        )
        .unwrap();
        assert!(bytes_simple.starts_with(b"%PDF-1.4"));
        assert!(bytes_simple.ends_with(b"%%EOF\n"));
    }
}

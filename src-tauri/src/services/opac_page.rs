use base64::Engine;

/// All public catalogue assets are embedded in the desktop binary.
pub fn render(server_name: &str) -> String {
    let name = server_name
        .replace('&', "&amp;")
        .replace('<', "&lt;")
        .replace('>', "&gt;")
        .replace('"', "&quot;")
        .replace('\'', "&#39;");
    let sans = base64::engine::general_purpose::STANDARD.encode(include_bytes!(
        "../../../node_modules/@fontsource-variable/hanken-grotesk/files/hanken-grotesk-latin-wght-normal.woff2"
    ));
    let mono = base64::engine::general_purpose::STANDARD.encode(include_bytes!(
        "../../../node_modules/@fontsource/courier-prime/files/courier-prime-latin-400-normal.woff2"
    ));
    let malayalam = base64::engine::general_purpose::STANDARD.encode(include_bytes!(
        "../../../node_modules/@fontsource-variable/noto-sans-malayalam/files/noto-sans-malayalam-malayalam-wght-normal.woff2"
    ));
    let css = include_str!("opac/styles.css")
        .replace("{{SANS_FONT}}", &sans)
        .replace("{{MONO_FONT}}", &mono)
        .replace("{{MALAYALAM_FONT}}", &malayalam);
    let css = format!(
        "/* {} */\n{}",
        include_str!("../../../public/licenses/NotoSansMalayalam-OFL.txt"),
        css
    );
    let logo = base64::engine::general_purpose::STANDARD
        .encode(include_bytes!("../../../src/assets/pusthakam-logo.png"));
    include_str!("opac/index.html")
        .replace("{{STYLES}}", &css)
        .replace("{{SCRIPT}}", include_str!("opac/catalogue.js"))
        .replace("{{LOGO}}", &logo)
        .replace("{{LIBRARY_NAME}}", &name)
}

#[cfg(test)]
mod tests {
    #[test]
    fn catalogue_embeds_assets_and_escapes_library_name() {
        let html = super::render("<script>alert('library')</script> & Books");
        assert!(!html.contains("<script>alert"));
        assert!(html.contains("&lt;script&gt;"));
        assert!(html.contains("data:font/woff2;base64,"));
        assert!(html.contains("font-family:NotoMalayalam"));
        assert!(html.contains("SIL OPEN FONT LICENSE"));
        assert!(html.contains("/api/opac/search?"));
        assert!(!html.contains("{{"));
        assert!(!html.contains("Balyakalasakhi"));
    }

    #[test]
    fn catalogue_places_product_branding_in_the_footer() {
        let html = super::render("Town Library");
        let header = html
            .split("<header")
            .nth(1)
            .unwrap()
            .split("</header>")
            .next()
            .unwrap();
        let footer = html
            .split("<footer")
            .nth(1)
            .unwrap()
            .split("</footer>")
            .next()
            .unwrap();
        assert!(header.contains("My account"));
        assert!(!header.contains("Pusthakam"));
        assert!(!header.contains("<img"));
        assert!(footer.contains("data:image/png;base64,"));
        assert!(footer.contains("<span>Pusthakam</span>"));
        assert!(!footer.contains("Melvin Varghese"));
    }
}

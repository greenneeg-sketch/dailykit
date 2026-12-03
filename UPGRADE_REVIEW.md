# Utility expansion — 2026-10-05

12 tools added: PDF merge, split/extract, page deletion; batch images; ID photo sizing; transparent signature; VAT; gross hourly/monthly pay; business day count with user-supplied holidays; text diff; literal replacement; image metadata inspection and pixel re-export. All run locally with no file upload API. Total51 tools,112 bilingual pages/sitemap entries. New guides document examples and limitations; account advertising settings are unchanged.

Benchmarks: official iLovePDF documentation for file order and range extraction; Squoosh browser-local image conversion; Diffchecker additions/deletions; Photopea crop/export. No third-party text or branded designs copied.

Checks: 12 tools initialize in both languages under jsdom. Actual PDF merge/extract/remove and per-page ZIP output verified. Batch JPG dimensions, ID photo JPEG dimensions/DPI and signature transparent PNG verified with Node canvas. Mathematical boundary checks for date inclusivity, duplicate holidays, percent/VAT/pay and literal replacement passed. Original EXIF tags absent after pixel re-encoding in fixture. Local scripts/routes, guide coverage, language categories, sitemap, AdSense and Naver verification checked. No native browser/device QA.

Libraries bundled: existing pdf-lib/JSZip; diff5.2.0(BSD),exifr7.1.3(MIT), license files retained. ID photos do not automatically validate official submission compliance; holidays are manually entered; pay is gross mathematical conversion, no automatic allowances/taxes; encrypted PDFs unsupported for editing; PDF forms/bookmarks/signatures may not survive; metadata tool only parses supported formats and is not a universal hidden-data detector.

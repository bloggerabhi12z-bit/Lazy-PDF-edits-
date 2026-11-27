# Word-to-PDF font fidelity

The Docker image installs open metric-compatible Office font replacements: Carlito (Calibri), Caladea (Cambria), and Liberation Sans/Serif/Mono (Arial, Times New Roman, Courier New). Calibri Light uses Carlito as a fallback, not an exact weight match. Fontconfig mappings are checked during image build. This avoids a silent Noto Sans fallback for common Word fonts.

## Deploy
Rebuild the DOCX conversion worker from services/docx-converter/Dockerfile with services/docx-converter as Docker build context. If deployed on Render, manually deploy the latest main commit with a cleared build cache if auto-deploy is disabled. Verify the worker URL used by the Vercel DOCX_CONVERTER_URL setting. Do not change secrets or URLs unnecessarily.

## Verify
Run fc-match Calibri, fc-match Cambria and fc-match Arial inside the rebuilt container. Convert a non-sensitive DOCX with tables, Calibri headings and regular text, and compare against Word or an independent LibreOffice reference. Verify page count, table wrapping, text extraction and embedded fonts using pdfinfo, pdftotext and pdffonts. The reported Retail Realtime sample had 8 pages before and 6 in an independent reference; aim for 6 without changing content or margins. Do not force page counts or shrink document text to hide layout errors. Custom fonts and complex Word layouts may still differ.

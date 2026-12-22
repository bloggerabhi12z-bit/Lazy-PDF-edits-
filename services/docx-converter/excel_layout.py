import sys, time, subprocess, uuid, re
from urllib.parse import urlsplit
import uno
from com.sun.star.sheet.CellFlags import STRING
from com.sun.star.beans import PropertyValue

def prop(name, value):
    p = PropertyValue(); p.Name = name; p.Value = value; return p

source, output, profile, layout, paper, orientation = sys.argv[1:]
pipe = 'lazy_' + uuid.uuid4().hex
proc = subprocess.Popen(['libreoffice', '-env:UserInstallation='+uno.systemPathToFileUrl(profile), '--headless', '--norestore', '--nodefault', '--nofirststartwizard', '--accept=pipe,name='+pipe+';urp;StarOffice.ComponentContext'], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
doc = None
try:
    ctx = uno.getComponentContext()
    resolver = ctx.ServiceManager.createInstanceWithContext('com.sun.star.bridge.UnoUrlResolver', ctx)
    startup_deadline = time.monotonic() + 25
    while time.monotonic() < startup_deadline:
        try:
            remote = resolver.resolve('uno:pipe,name='+pipe+';urp;StarOffice.ComponentContext'); break
        except Exception:
            if proc.poll() is not None: raise RuntimeError('Office startup failed')
            time.sleep(.2)
    else: raise RuntimeError('Office startup timeout')
    desktop = remote.ServiceManager.createInstanceWithContext('com.sun.star.frame.Desktop', remote)
    doc = desktop.loadComponentFromURL(uno.systemPathToFileUrl(source), '_blank', 0, (prop('Hidden', True), prop('ReadOnly', True), prop('MacroExecutionMode', 0), prop('UpdateDocMode', 0)))
    if not doc or not doc.supportsService('com.sun.star.sheet.SpreadsheetDocument'): raise RuntimeError('Invalid spreadsheet')
    sheets = doc.getSheets()
    styles = doc.getStyleFamilies().getByName('PageStyles')
    visible = []
    for name in sheets.getElementNames():
        sheet = sheets.getByName(name)
        if sheet.IsVisible:
            cursor = sheet.createCursor()
            cursor.gotoStartOfUsedArea(False)
            cursor.gotoEndOfUsedArea(True)
            visible.append((sheet, cursor.getRangeAddress()))
        else:
            sheet.setPrintAreas(())
    if not visible: raise RuntimeError('No visible worksheets')
    if layout != 'original':
        landscape = orientation == 'landscape' or (orientation == 'auto' and any(area.EndColumn-area.StartColumn >= 5 for _, area in visible))
        width, height = {'a4':(21000,29700),'a3':(29700,42000),'a2':(42000,59400),'a1':(59400,84100),'letter':(21590,27940)}[paper]
        # Leave explicit print ranges intact and let Calc determine implicit
        # ranges. A used-cell range clips text that spills into blank columns.
        for sheet, _ in visible:
            style = styles.getByName(sheet.PageStyle)
            style.IsLandscape = landscape
            style.Width, style.Height = (height,width) if landscape else (width,height)
            style.ScaleToPages = 0
            style.ScaleToPagesX = 1
            style.ScaleToPagesY = 1 if layout == 'fit' else 0
    # Convert plain HTTP(S) URL cells into native Calc hyperlinks in memory.
    # Preserve formulas, existing rich-text links and all other cell values.
    for sheet, area in visible:
        ranges = sheet.queryContentCells(STRING)
        for region in ranges.getRangeAddresses():
            # Read bounded blocks in one UNO call, rather than crossing the
            # process boundary twice for every ordinary text cell.
            columns = region.EndColumn - region.StartColumn + 1
            block_rows = max(1, min(128, 8192 // columns))
            for first in range(region.StartRow, region.EndRow + 1, block_rows):
                last = min(first + block_rows - 1, region.EndRow)
                values = sheet.getCellRangeByPosition(region.StartColumn, first, region.EndColumn, last).getDataArray()
                for row_offset, row_values in enumerate(values):
                    for col_offset, text in enumerate(row_values):
                        if not isinstance(text, str) or not re.fullmatch(r'https?://[^\s<>"]+', text, re.IGNORECASE):
                            continue
                        cell = sheet.getCellByPosition(region.StartColumn + col_offset, first + row_offset)
                        try:
                            parsed = urlsplit(text)
                            if not parsed.hostname or parsed.username or parsed.password:
                                continue
                        except ValueError:
                            continue
                        fields = cell.getTextFields()
                        if fields.hasElements():
                            continue
                        field = doc.createInstance('com.sun.star.text.TextField.URL')
                        field.URL = text
                        field.Representation = text
                        cursor = cell.createTextCursor()
                        cursor.gotoStart(False)
                        cursor.gotoEnd(True)
                        cell.insertTextContent(cursor, field, True)
    filter_data = (prop('UseTaggedPDF', True), prop('ExportBookmarks', True))
    doc.storeToURL(uno.systemPathToFileUrl(output), (prop('FilterName','calc_pdf_Export'),prop('FilterData',uno.Any('[]com.sun.star.beans.PropertyValue',filter_data)),prop('Overwrite',True)))
finally:
    try:
        if doc: doc.close(True)
    finally:
        proc.terminate()
        try: proc.wait(timeout=5)
        except subprocess.TimeoutExpired: proc.kill(); proc.wait()

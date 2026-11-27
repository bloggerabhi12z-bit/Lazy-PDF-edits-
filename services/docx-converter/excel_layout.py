import sys, time, subprocess, uuid
import uno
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
    for attempt in range(100):
        try:
            remote = resolver.resolve('uno:pipe,name='+pipe+';urp;StarOffice.ComponentContext'); break
        except Exception:
            if proc.poll() is not None: raise RuntimeError('Office startup failed')
            time.sleep(.1)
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
        width, height = {'a4':(21000,29700),'a3':(29700,42000),'letter':(21590,27940)}[paper]
        for sheet, area in visible:
            if not sheet.getPrintAreas(): sheet.setPrintAreas((area,))
            style = styles.getByName(sheet.PageStyle)
            style.IsLandscape = landscape
            style.Width, style.Height = (height,width) if landscape else (width,height)
            style.ScaleToPages = 0
            style.ScaleToPagesX = 1
            style.ScaleToPagesY = 1 if layout == 'fit' else 0
    doc.storeToURL(uno.systemPathToFileUrl(output), (prop('FilterName','calc_pdf_Export'),prop('Overwrite',True)))
finally:
    try:
        if doc: doc.close(True)
    finally:
        proc.terminate()
        try: proc.wait(timeout=5)
        except subprocess.TimeoutExpired: proc.kill(); proc.wait()

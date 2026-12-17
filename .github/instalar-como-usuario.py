# Instala la APK tocando la pantalla del instalador, como lo haría una persona
import subprocess, time, re, sys, html
def sh(c): return subprocess.run(c, shell=True, capture_output=True, text=True).stdout
log = open(sys.argv[1], 'a')
def L(t): log.write(t + '\n'); log.flush()
URL = 'https://github.com/infominorte-prog/taller-argentos/releases/download/apk/TallerArgentos.apk'
sh('adb shell appops set com.android.chrome REQUEST_INSTALL_PACKAGES allow'); L('Permiso de instalar apps desconocidas para Chrome: activado (como lo activaría la persona)')
L(sh('adb shell am start -a android.intent.action.VIEW -d %s com.android.chrome' % URL))
botones = ['Accept & continue', 'Use without an account', 'No thanks', 'No, thanks', 'Download anyway', 'Download', 'Keep', 'Open', 'Install anyway', 'INSTALL ANYWAY', 'Instalar de todas formas', 'Install', 'INSTALL', 'Instalar', 'Update', 'Continue', 'CONTINUE', 'Settings', 'SETTINGS', 'OK', 'Got it', 'Scan app', 'Done', 'DONE', 'Open', 'OPEN']
vistos = []
for paso in range(30):
    time.sleep(6)
    sh('adb shell uiautomator dump /sdcard/ui.xml')
    xml = sh('adb shell cat /sdcard/ui.xml')
    textos = [html.unescape(t) for t in re.findall(r'text="([^"]+)"', xml) if t.strip()]
    L('PANTALLA %d: %s' % (paso, ' | '.join(textos[:25])))
    sh('adb exec-out screencap -p > instalar-%02d.png' % paso)
    if any(re.search(r'^App installed|Aplicación instalada', t, re.I) for t in textos):
        L('RESULTADO: INSTALADA'); break
    if any(re.search(r"not installed|No se instaló|wasn.t installed|blocked|bloquead", t, re.I) for t in textos):
        L('RESULTADO: NO SE INSTALÓ'); break
    if any(t == 'Allow from this source' for t in textos):
        if 'checked="true"' not in ''.join(re.findall(r'<node[^>]*class="android.widget.Switch"[^>]*>', xml)):
            m3 = re.search(r'<node[^>]*class="android.widget.Switch"[^>]*bounds="\[(\d+),(\d+)\]\[(\d+),(\d+)\]"', xml)
            if m3: sh('adb shell input tap %d %d' % ((int(m3.group(1))+int(m3.group(3)))//2, (int(m3.group(2))+int(m3.group(4)))//2)); L('  activé el permiso'); time.sleep(2)
        if not getattr(sys, '_atras', False):
            sh('adb shell input keyevent KEYCODE_BACK'); L('  volví al instalador'); sys._atras = True
        continue
    tocado = False
    for b in botones:
        be = re.escape(html.escape(b, quote=True))
        m = re.search(r'text="%s"[^>]*?bounds="\[(\d+),(\d+)\]\[(\d+),(\d+)\]"' % be, xml, re.I)
        if not m:
            m = re.search(r'bounds="\[(\d+),(\d+)\]\[(\d+),(\d+)\]"[^>]*?text="%s"' % be, xml, re.I)
        if m:
            x = (int(m.group(1)) + int(m.group(3))) // 2; y = (int(m.group(2)) + int(m.group(4))) // 2
            sh('adb shell input tap %d %d' % (x, y)); L('  toqué: ' + b); tocado = True
            break
    if not tocado:
        L('  sin botones conocidos')
L('paquete: ' + (sh('adb shell pm list packages ar.taller.argentos').strip() or 'NO INSTALADO'))
L('motivo según el sistema: ' + sh('adb logcat -d | grep -iE "INSTALL_FAILED|INSTALL_PARSE|PackageInstaller.*fail|Verification|PackageVerifier|Play Protect" | tail -15'))

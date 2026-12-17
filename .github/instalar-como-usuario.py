# Instala la APK tocando la pantalla del instalador, como lo haría una persona
import subprocess, time, re, sys
def sh(c): return subprocess.run(c, shell=True, capture_output=True, text=True).stdout
log = open(sys.argv[1], 'a')
def L(t): log.write(t + '\n'); log.flush()
sh('adb push app.apk /sdcard/Download/TallerArgentos.apk')
sh('adb shell appops set com.android.shell REQUEST_INSTALL_PACKAGES allow')
L(sh('adb shell am start -a android.intent.action.VIEW -t application/vnd.android.package-archive -d file:///sdcard/Download/TallerArgentos.apk -f 1'))
botones = ['Install anyway', 'INSTALL ANYWAY', 'Instalar de todas formas', 'Install', 'INSTALL', 'Instalar', 'Update', 'Continue', 'CONTINUE', 'Settings', 'SETTINGS', 'Allow from this source', 'OK', 'Got it', 'Scan app', 'Done', 'DONE', 'Open', 'OPEN']
vistos = []
for paso in range(14):
    time.sleep(6)
    sh('adb shell uiautomator dump /sdcard/ui.xml')
    xml = sh('adb shell cat /sdcard/ui.xml')
    textos = [t for t in re.findall(r'text="([^"]+)"', xml) if t.strip()]
    L('PANTALLA %d: %s' % (paso, ' | '.join(textos[:25])))
    sh('adb exec-out screencap -p > instalar-%02d.png' % paso)
    if any(re.search(r'App installed|Aplicación instalada|installed', t, re.I) for t in textos) and not any(t in ('Install', 'INSTALL') for t in textos):
        L('RESULTADO: INSTALADA'); break
    if any(re.search(r"not installed|No se instaló|wasn.t installed|blocked|bloquead", t, re.I) for t in textos):
        L('RESULTADO: NO SE INSTALÓ'); break
    tocado = False
    for b in botones:
        m = re.search(r'text="%s"[^>]*?bounds="\[(\d+),(\d+)\]\[(\d+),(\d+)\]"' % re.escape(b), xml)
        if not m:
            m = re.search(r'bounds="\[(\d+),(\d+)\]\[(\d+),(\d+)\]"[^>]*?text="%s"' % re.escape(b), xml)
        if m:
            x = (int(m.group(1)) + int(m.group(3))) // 2; y = (int(m.group(2)) + int(m.group(4))) // 2
            sh('adb shell input tap %d %d' % (x, y)); L('  toqué: ' + b); tocado = True
            if b in ('Settings', 'SETTINGS'):
                time.sleep(4); sh('adb shell uiautomator dump /sdcard/ui.xml'); x2 = sh('adb shell cat /sdcard/ui.xml')
                m2 = re.search(r'class="android.widget.Switch"[^>]*?bounds="\[(\d+),(\d+)\]\[(\d+),(\d+)\]"', x2)
                if m2: sh('adb shell input tap %d %d' % ((int(m2.group(1))+int(m2.group(3)))//2, (int(m2.group(2))+int(m2.group(4)))//2)); L('  activé el permiso')
                time.sleep(2); sh('adb shell input keyevent KEYCODE_BACK')
            break
    if not tocado:
        L('  sin botones conocidos')
L('paquete: ' + (sh('adb shell pm list packages ar.taller.argentos').strip() or 'NO INSTALADO'))
L('motivo según el sistema: ' + sh('adb logcat -d | grep -iE "INSTALL_FAILED|INSTALL_PARSE|PackageInstaller.*fail|Verification|PackageVerifier|Play Protect" | tail -15'))

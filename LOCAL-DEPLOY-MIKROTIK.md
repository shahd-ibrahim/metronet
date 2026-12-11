# دليل التشغيل المحلي لموقع ميترو نت والربط مع شبكة MikroTik Hotspot

هذا الدليل يشرح كيفية تشغيل موقع **ميترو نت** محلياً داخل الشبكة الداخلية **100% بدون الحاجة لإنترنت** (مع لوحة التحكم `/admin`)، وربطه براوتر **MikroTik** بحيث يفتح لكل مشترك على الشبكة **تماماً مثل صفحة الهوت سبوت** حتى قبل إدخال البطاقة أو بدون رصيد إنترنت.

---

## المتطلبات على جهاز/سيرفر التشغيل المحلي
- أي جهاز كمبيوتر (Windows) أو سيرفر/راسبيري باي (Linux) متصل بالشبكة الداخلية.
- تثبيت **Node.js (إصدار 20 أو أحدث — يُفضّل 22 LTS)** مرة واحدة فقط:
  - تحميل ويندوز: `https://nodejs.org`
  - **ملاحظة:** لا تحتاج تثبيت `npm install` ولا تحتاج إنترنت بعد التثبيت — مجلد `metronet-local` جاهز للعمل مباشرة!

---

## أولاً: إعداد وتشغيل الموقع محلياً (بضغطة زر)

1. انسخ مجلد `metronet-local` إلى جهاز السيرفر المحلي (مثلاً: `C:\metronet-local` على ويندوز، أو `/opt/metronet-local` على لينكس).
2. افتح ملف **`config.env`** بأي محرر نصوص (Notepad) وعدّل الإعدادات حسب رغبتك:
   - `PORT=3000` (أو **`PORT=80`** ليفتح الرابط مباشرة بدون كتابة `:3000` — بشرط ألا يكون هناك برنامج آخر مثل Apache/XAMPP/IIS يعمل على المنفذ 80).
   - `ADMIN_PASSWORD=...` غيّر كلمة مرور لوحة التحكم `/admin` إلى كلمة قوية خاصة بك.
3. شغّل السيرفر:
   - **على Windows:** اضغط مرتين على ملف **`start-windows.bat`**.
   - **على Linux:** شغّل الأمر:
     ```bash
     chmod +x start-linux.sh
     ./start-linux.sh
     ```
4. ستظهر في الشاشة روابط الموقع المباشرة على الشبكة المحلية، مثل:
   - الموقع: `http://192.168.88.10:3000` (أو `http://192.168.88.10` إذا كان `PORT=80`)
   - لوحة التحكم: `http://192.168.88.10:3000/admin`

### فتح المنفذ في جدار حماية Windows (مرة واحدة فقط)
إذا فتح الموقع على نفس الجهاز ولم يفتح من الجوالات/الأجهزة الأخرى في الشبكة، افتح **PowerShell كمسؤول (Run as Administrator)** ونفّذ الأمر المناسب للمنفذ الذي اخترته:

- للمنفذ `3000`:
  ```powershell
  netsh advfirewall firewall add rule name="MetroNet Local 3000" dir=in action=allow protocol=TCP localport=3000
  ```
- أو للمنفذ `80`:
  ```powershell
  netsh advfirewall firewall add rule name="MetroNet Local 80" dir=in action=allow protocol=TCP localport=80
  ```

### تشغيل دائم في الخلفية على Linux (systemd)
الملف `metronet.service` جاهز داخل مجلد الحزمة. لتشغيل الموقع 24/7 وتلقائياً بعد إعادة تشغيل السيرفر:
```bash
sudo cp /opt/metronet-local/metronet.service /etc/systemd/system/metronet.service
sudo systemctl daemon-reload
sudo systemctl enable --now metronet
sudo systemctl status metronet
```

---

## ثانياً: إعدادات MikroTik (لجعل الرابط داخلياً مثل صفحة الهوت سبوت)

> **افتراض في الأمثلة أدناه:**
> - عنوان IP الثابت للجهاز الذي يشغّل الموقع هو: **`192.168.88.10`** *(استبدله بالـ IP الفعلي لجهازك)*.
> - الاسم الداخلي للموقع هو: **`metro.net`** *(أو `metronet.local` — يمكنك اختيار أي اسم)*.

### الخطوة 1: تثبيت IP السيرفر المحلي في MikroTik
من **WinBox**:
- اذهب إلى **IP → DHCP Server → Leases**
- ابحث عن جهاز السيرفر المحلي، اضغط عليه بزر الفأرة الأيمن واختر **Make Static** (أو ثبّت له IP يدوي خارج نطاق الـ DHCP).

### الخطوة 2: السماح بفتح الموقع بدون بطاقة أو رصيد (Walled Garden IP List)
هذه أهم خطوة لتجعل الموقع يعمل **قبل تسجيل الدخول** مثل صفحة الهوت سبوت تماماً.

**من WinBox:**
- اذهب إلى **IP → Hotspot → Walled Garden IP List** → اضغط **`+`**
- **Action:** `accept`
- **Dst. Address:** `192.168.88.10`
- **Protocol:** `tcp`
- **Dst. Port:** `80` (أو `3000` حسب `config.env`)
- **Comment:** `MetroNet Local Portal`

**أو مباشرة من Terminal في MikroTik:**
```routeros
/ip hotspot walled-garden ip add action=accept dst-address=192.168.88.10 protocol=tcp dst-port=80 comment="MetroNet Local Portal"
```
*(إذا كنت تستخدم المنفذ 3000، غيّر `dst-port=80` إلى `dst-port=3000` — أو أزل `dst-port` لفتح كل منافذ ذلك الـ IP).*

> **ملاحظة مهمة (IP Binding):** يُفضّل أيضاً إعطاء جهاز السيرفر نفسه صلاحية `bypassed` حتى لا يطلب منه الهوت سبوت تسجيل دخول:
> ```routeros
> /ip hotspot ip-binding add address=192.168.88.10 type=bypassed comment="MetroNet Local Server"
> ```

### الخطوة 3: إنشاء رابط داخلي سهل (Static DNS)
ليفتح المشتركون الموقع بكتابة اسم سهل مثل **`http://metro.net`** بدل كتابة الأرقام:

**من WinBox:**
- اذهب إلى **IP → DNS** وتأكد من تفعيل **Allow Remote Requests**.
- اضغط **Static** → **`+`**:
  - **Name:** `metro.net` (وأضف سطراً آخر لـ `www.metro.net` إذا أردت)
  - **Address:** `192.168.88.10`

**أو من Terminal في MikroTik:**
```routeros
/ip dns set allow-remote-requests=yes
/ip dns static add name="metro.net" address=192.168.88.10 comment="MetroNet Local"
/ip dns static add name="www.metro.net" address=192.168.88.10 comment="MetroNet Local"
```

> **ملاحظة:** لكي يفتح `http://metro.net` مباشرة بدون كتابة `:3000`، ضع `PORT=80` في ملف `config.env`.
> أما إذا كان المنفذ 80 مشغولاً على جهاز الويندوز واضطررت لاستخدام `PORT=3000`، فالرابط سيكون `http://metro.net:3000` (أو يمكن إضافة قاعدة `dst-nat` في المايكروتك لتحويل المنفذ 80 إلى 3000 على نفس الـ IP).

### الخطوة 4 (الأقوى — الربط المباشر الكامل مع المايكروتك):
يحتوي الموقع الآن على **قسم وزر تسجيل دخول بطاقة الهوتسبوت** مدمج ومجهّز للربط المباشر مع MikroTik، مع مولّد تلقائي داخل لوحة التحكم!

1. افتح لوحة التحكم: `http://metro.net/admin` (أو `http://192.168.88.10:3000/admin`)
2. ادخل إلى تبويب **«الهوتسبوت والمايكروتك»** واضبط:
   - رابط تسجيل الدخول (`Login URL` مثل `http://10.5.50.1/login`)
   - نوع البطاقات (كود فقط بكلمة مرور فارغة / كود مع نفس كلمة المرور / مستخدم وكلمة مرور)
   - الرابط الداخلي للموقع (مثل `http://metro.net`)
3. اضغط **«تحميل login.html»** من أسفل الصفحة وارفعه في مجلد `hotspot` داخل WinBox → Files.
4. تأكد من تفعيل **HTTP PAP** في بروفايل الهوتسبوت (`IP → Hotspot → Server Profiles → Login → HTTP PAP`):
   ```routeros
   /ip hotspot profile set [find default=yes] login-by=http-pap,cookie
   ```
5. **أو كخيار بديل (إضافة زر فقط في صفحتك الحالية):** داخل ملف `login.html` الحالي على المايكروتك، أضف هذا الزر:
```html
<a href="http://metro.net" target="_blank" style="display:block;text-align:center;margin-top:12px;padding:12px 16px;background:#0ea5e9;color:#ffffff;border-radius:10px;text-decoration:none;font-weight:bold;">
  تعرّف على باقات وعروض ميترو نت
</a>
```

---

## خيار إضافي: تجربة سريعة لرابط Vercel عبر Walled Garden (بدون سيرفر محلي)
إذا أردت التجربة السريعة خلال دقيقة واحدة قبل تجهيز السيرفر المحلي (يتطلب أن يكون المايكروتك متصلاً بالإنترنت):

```routeros
/ip hotspot walled-garden add action=allow dst-host="metronet-pi.vercel.app" comment="MetroNet Vercel Test"
```
بعد هذا الأمر، يستطيع أي مشترك غير مسجّل دخول فتح `https://metronet-pi.vercel.app` مباشرة.

---

## أين تُحفظ تعديلات لوحة التحكم `/admin`؟
- عند التعديل والحفظ من لوحة التحكم (`http://metro.net/admin`)، تُحفظ كل البيانات محلياً داخل الملف:
  `metronet-local/data/site-data.json`
- لأخذ نسخة احتياطية من الأسعار والباقات، يكفي نسخ هذا الملف فقط.
- **ملاحظة:** لتحديث الموقع لاحقاً بنسخة جديدة، انسخ ملف `data/site-data.json` وملف `config.env` من النسخة القديمة إلى الجديدة.

const field=document.querySelector('#viewer-language');
const langs=['en','es','ru','hi','zh-Hans','de','ar','fr'];
let locale='en';
const matrix = rows => new Map(rows.trim().split('\n').map(row=>{const [key,...values]=row.split('|');if(values.length!==langs.length-1)throw Error('Incomplete locale: '+key);return [key,values]}));
const copy=matrix(`
tag|PROTOTIPO DE INVESTIGACIÓN|ИССЛЕДОВАТЕЛЬСКИЙ ПРОТОТИП|शोध प्रोटोटाइप|研究原型|FORSCHUNGSPROTOTYP|نموذج بحثي|PROTOTYPE DE RECHERCHE
install|Instalar o descargar|Установить или скачать|इंस्टॉल करें या डाउनलोड करें|安装或下载|Installieren oder herunterladen|تثبيت أو تنزيل|Installer ou télécharger
lang|Idioma|Язык|भाषा|语言|Sprache|اللغة|Langue
eyebrow|INVESTIGACIÓN CON POCAS PROYECCIONES|ИССЛЕДОВАНИЕ ПО НЕСКОЛЬКИМ ПРОЕКЦИЯМ|कम प्रक्षेपों पर आधारित शोध|稀疏视角研究|FORSCHUNG MIT WENIGEN PROJEKTIONEN|بحث باستخدام عدد محدود من الإسقاطات|RECHERCHE À PARTIR DE QUELQUES PROJECTIONS
h1|Explora la forma dental|Изучите форму зуба|दाँत की आकृति देखें|探索牙齿形态|Die Form eines Zahns erkunden|استكشف شكل السن|Explorez la forme d’une dent
h1em|en tres dimensiones.|в трёх измерениях.|तीन आयामों में।|三维视图。|in drei Dimensionen.|بثلاثة أبعاد.|en trois dimensions.
intro|Este prototipo estima en el navegador la superficie externa de un diente a baja resolución a partir de dos o tres radiografías. Por defecto solo usa A y C. La superficie está normalizada, sin escala física ni anatomía interna. Se registran los metadatos de adquisición para una futura integración con una estación radiográfica.|Прототип в браузере оценивает внешнюю форму зуба в низком разрешении по двум или трём снимкам. По умолчанию используются только A и C. Поверхность нормализована, без физического масштаба и внутренней анатомии. Метаданные съёмки сохраняются для возможной будущей интеграции с рентгеновской станцией.|यह प्रोटोटाइप ब्राउज़र में दो या तीन रेडियोग्राफ़ से दाँत की बाहरी आकृति का कम-रिज़ॉल्यूशन अनुमान लगाता है। डिफ़ॉल्ट रूप से केवल A और C इस्तेमाल होते हैं। सतह सामान्यीकृत है; इसमें भौतिक पैमाना या आंतरिक संरचना नहीं है। भविष्य में एक्स-रे वर्कस्टेशन से जोड़ने के लिए इमेजिंग मेटाडेटा दर्ज होता है।|此浏览器原型根据两张或三张X光片估算牙齿的低分辨率外形。默认仅使用 A 和 C。结果是归一化外表面，不含实际尺寸或内部解剖结构。系统记录采集元数据，以便未来与X光工作站集成。|Dieser Browser-Prototyp schätzt aus zwei oder drei Röntgenaufnahmen die äußere Zahnform in niedriger Auflösung. Standardmäßig werden nur A und C verwendet. Das Ergebnis ist eine normierte Oberfläche ohne realen Maßstab oder innere Anatomie. Aufnahmemetadaten werden für eine mögliche spätere Anbindung an einen Röntgenarbeitsplatz erfasst.|يقدّر هذا النموذج في المتصفح السطح الخارجي للسن بدقة منخفضة من صورتين أو ثلاث صور أشعة. يستخدم افتراضيًا الصورتين A وC فقط. النتيجة سطح بأبعاد نسبية دون مقياس فعلي أو بنية داخلية. تُسجّل بيانات الالتقاط لتسهيل الربط مستقبلًا بمحطة التصوير بالأشعة.|Ce prototype estime dans le navigateur la surface externe d’une dent à basse résolution à partir de deux ou trois radiographies. Par défaut, seules A et C sont utilisées. La surface est normalisée, sans échelle physique ni anatomie interne. Les métadonnées d’acquisition sont enregistrées en vue d’une intégration future à un poste de radiographie.
research|Solo para investigación|Только для исследований|केवल शोध के लिए|仅供研究使用|Nur für Forschungszwecke|للبحث فقط|Recherche uniquement
scope|Punto de control de investigación ACTA-DIRECT con dientes extraídos. Los ángulos y la geometría de proyección son supuestos. No se ha validado con radiografías de pacientes, no reconstruye la atenuación de TC y no debe usarse para diagnóstico, mediciones, planificación de tratamientos ni decisiones clínicas.|Исследовательская модель ACTA-DIRECT на удалённых зубах. Углы и геометрия проекций предполагаются. Нет валидации на снимках пациентов; модель не восстанавливает коэффициенты ослабления КТ. Не использовать для диагностики, измерений, планирования лечения или клинических решений.|ACTA-DIRECT का निकाले गए दाँतों वाला शोध मॉडल। कोण और प्रक्षेप ज्यामिति अनुमानित हैं। रोगियों के एक्स-रे पर सत्यापन नहीं हुआ; यह CT क्षीणन नहीं बनाता। निदान, माप, उपचार योजना या नैदानिक निर्णयों के लिए इस्तेमाल न करें।|ACTA-DIRECT 离体牙研究模型。视角和投影几何均为假设。未经患者X光片验证，不重建CT衰减值，不得用于诊断、测量、治疗计划或临床决策。|ACTA-DIRECT-Forschungsmodell auf Basis extrahierter Zähne. Aufnahmewinkel und Projektionsgeometrie werden angenommen. Nicht anhand von Patientenaufnahmen validiert. Das Modell rekonstruiert keine CT-Schwächungswerte und darf nicht für Diagnose, Messungen, Behandlungsplanung oder klinische Entscheidungen verwendet werden.|نموذج بحثي من ACTA-DIRECT على أسنان مخلوعة. زوايا الالتقاط وهندسة الإسقاط مفترضة. لم يُتحقّق منه على أشعات مرضى ولا يعيد بناء قيم التوهين في التصوير المقطعي. لا يُستخدم للتشخيص أو القياسات أو تخطيط العلاج أو القرارات السريرية.|Modèle de recherche ACTA-DIRECT sur dents extraites. Les angles et la géométrie de projection sont supposés. Le modèle n’a pas été validé sur des radiographies de patients et ne reconstruit pas l’atténuation au scanner. Ne pas utiliser pour le diagnostic, les mesures, la planification du traitement ou les décisions cliniques.
guide|Captura guiada: 2 vistas, máximo 3|Съёмка по схеме: 2 проекции, не более 3|निर्देशित इमेजिंग: 2 दृश्य, अधिकतम 3|引导采集：两张视图，最多三张|Aufnahmeleitfaden: zwei Ansichten, höchstens drei|دليل الالتقاط: صورتان، بحد أقصى ثلاث|Acquisition guidée : deux vues, trois au maximum
rad|Radiografías|Рентгеновские снимки|रेडियोग्राफ़|X光片|Röntgenaufnahmen|صور الأشعة|Radiographies
radhelp|Usa radiografías del mismo tamaño en escala de grises de un solo diente aislado, según la guía de arriba. Elige el protocolo antes de cargar el ejemplo. En modo de dos vistas, se ignora B aunque haya un archivo seleccionado. Confirma que A y C son del mismo diente. La aplicación no puede comprobarlo.|Используйте одинаковые по размеру снимки одного изолированного зуба в оттенках серого согласно схеме выше. Выберите протокол до загрузки примера. В режиме двух проекций снимок B игнорируется даже при выбранном файле. Убедитесь, что A и C показывают один зуб. Приложение не может это проверить.|ऊपर दिए प्रोटोकॉल के अनुसार एक अलग दाँत के समान आकार के ग्रेस्केल रेडियोग्राफ़ इस्तेमाल करें। उदाहरण लोड करने से पहले प्रोटोकॉल चुनें। दो दृश्यों के मोड में फ़ाइल चुनी हो तब भी B इस्तेमाल नहीं होता। पुष्टि करें कि A और C एक ही दाँत के हैं। ऐप इसकी जाँच नहीं कर सकता।|按上方引导协议使用同一颗离体牙、尺寸相同的灰度X光片。先选择协议，再加载示例。双视图模式即使选了文件也会忽略 B。请确认 A 和 C 来自同一颗牙；本应用无法核验。|Verwenden Sie gleich große Graustufenaufnahmen eines einzelnen, freigestellten Zahns gemäß dem obigen Leitfaden. Wählen Sie das Protokoll, bevor Sie das Beispiel laden. Im Zwei-Ansichten-Modus wird B auch bei ausgewählter Datei ignoriert. Prüfen Sie, ob A und C denselben Zahn zeigen. Die Anwendung kann das nicht überprüfen.|استخدم صورًا رمادية متساوية الأبعاد للسن المعزول نفسه وفق الدليل أعلاه. اختر عدد الصور قبل تحميل المثال. في وضع الصورتين يتجاهل التطبيق B حتى لو اخترت لها ملفًا. تحقّق بنفسك من أن A وC للسن نفسه؛ التطبيق لا يستطيع التحقق من ذلك.|Utilisez des radiographies en niveaux de gris, de mêmes dimensions et portant sur une seule dent isolée, selon le guide ci-dessus. Choisissez le protocole avant de charger l’exemple. En mode deux vues, B est ignorée même si un fichier est sélectionné. Vérifiez que A et C montrent la même dent : l’application ne peut pas le vérifier.
a|Vista A|Проекция A|दृश्य A|视图 A|Ansicht A|الصورة A|Vue A
b|Vista B|Проекция B|दृश्य B|视图 B|Ansicht B|الصورة B|Vue B
c|Vista C|Проекция C|दृश्य C|视图 C|Ansicht C|الصورة C|Vue C
mesial|mesial|мезиальная|मेसियल|近中|mesial|أنسية|mésiale
straight|recta|прямая|सीधा|正位|gerade|مستقيمة|droite
distal|distal|дистальная|डिस्टल|远中|distal|وحشية|distale
scopeNote|La guía completa, los detalles técnicos y el asistente de evaluación siguen en inglés.|Полное руководство, технические сведения и помощник по оценке пока доступны на английском.|पूरी गाइड, तकनीकी जानकारी और बेंचमार्क सहायक अभी अंग्रेज़ी में हैं।|完整采集指南、技术详情和评估助手仍为英文。|Der vollständige Aufnahmeleitfaden, technische Details und der Assistent zur Auswertung bleiben auf Englisch.|دليل الالتقاط الكامل والتفاصيل الفنية وأداة التقييم متوفّرة بالإنجليزية فقط.|Le guide d’acquisition complet, les détails techniques et l’outil d’évaluation restent en anglais.
angleA|Ángulo A (°)|Угол A (°)|दृश्य A का कोण (°)|视图 A 角度（°）|Winkel A (°)|زاوية A (درجة)|Angle A (°)
angleB|Ángulo B (°)|Угол B (°)|दृश्य B का कोण (°)|视图 B 角度（°）|Winkel B (°)|زاوية B (درجة)|Angle B (°)
angleC|Ángulo C (°)|Угол C (°)|दृश्य C का कोण (°)|视图 C 角度（°）|Winkel C (°)|زاوية C (درجة)|Angle C (°)
pixel|Espaciado de píxeles (mm)|Шаг пикселя (мм)|पिक्सेल अंतर (mm)|像素间距（mm）|Pixelabstand (mm)|تباعد البكسلات (مم)|Espacement des pixels (mm)
sdd|Fuente–detector (mm)|Источник–детектор (мм)|स्रोत–डिटेक्टर दूरी (mm)|源到探测器距离（mm）|Quelle–Detektor (mm)|المصدر إلى الكاشف (مم)|Source–détecteur (mm)
sod|Fuente–objeto (mm)|Источник–объект (мм)|स्रोत–वस्तु दूरी (mm)|源到物体距离（mm）|Quelle–Objekt (mm)|المصدر إلى الجسم (مم)|Source–objet (mm)
optional|opcional|необязательно|वैकल्पिक|可选|optional|اختياري|facultatif
presetTwo|Protocolo de 2 vistas · −10° / +10°|Протокол двух проекций · −10° / +10°|2 दृश्यों का प्रोटोकॉल · −10° / +10°|双视图协议 · −10° / +10°|Protokoll mit zwei Ansichten · −10° / +10°|بروتوكول الصورتين ‎−10° / +10°|Protocole deux vues · −10° / +10°
presetThree|Protocolo de 3 vistas · −10° / 0° / +10°|Протокол трёх проекций · −10° / 0° / +10°|3 दृश्यों का प्रोटोकॉल · −10° / 0° / +10°|三视图协议 · −10° / 0° / +10°|Protokoll mit drei Ansichten · −10° / 0° / +10°|بروتوكول الثلاث صور ‎−10° / 0° / +10°|Protocole trois vues · −10° / 0° / +10°
metadata|Metadatos de adquisición|Метаданные съёмки|इमेजिंग मेटाडेटा|采集元数据|Aufnahmemetadaten|بيانات الالتقاط|Métadonnées d’acquisition
metahelp|Introduce los ángulos medidos. El modelo de investigación presupone −10°, 0° y +10°. Los metadatos no calibran la reconstrucción.|Укажите измеренные углы. Модель предполагает −10°, 0°, +10°. Эти метаданные не калибруют реконструкцию.|मापे गए कोण दर्ज करें। शोध मॉडल −10°, 0°, +10° मानता है। यह मेटाडेटा पुनर्निर्माण को कैलिब्रेट नहीं करता।|请输入实测角度。研究模型假设角度为 −10°、0°、+10°。这些元数据不会校准重建结果。|Geben Sie die gemessenen Winkel ein. Das Forschungsmodell setzt −10°, 0° und +10° voraus. Die eingegebenen Metadaten kalibrieren die Rekonstruktion nicht.|أدخل الزوايا المقاسة. يفترض النموذج البحثي زوايا ‎−10° و0° و‎+10°. هذه البيانات لا تعاير إعادة البناء.|Saisissez les angles mesurés. Le modèle de recherche suppose −10°, 0° et +10°. Ces métadonnées ne calibrent pas la reconstruction.
count|Vistas utilizadas (se recomiendan 2)|Количество проекций (рекомендуется 2)|दृश्यों की संख्या (2 अनुशंसित)|视图数量（建议两张）|Verwendete Ansichten (zwei empfohlen)|عدد الصور (يُوصى بصورتين)|Nombre de vues (deux recommandées)
two|Dos vistas inclinadas (−10° / +10°)|Две косые проекции (−10° / +10°)|दो तिरछे दृश्य (−10° / +10°)|两张倾斜视图（−10° / +10°）|Zwei schräge Ansichten (−10° / +10°)|صورتان مائلتان ‎−10° / +10°|Deux vues obliques (−10° / +10°)
three|Las tres vistas (−10° / 0° / +10°)|Все три проекции (−10° / 0° / +10°)|तीनों दृश्य (−10° / 0° / +10°)|全部三张视图（−10° / 0° / +10°）|Alle drei Ansichten (−10° / 0° / +10°)|الصور الثلاث ‎−10° / 0° / +10°|Les trois vues (−10° / 0° / +10°)
one|Vista recta|Прямая проекция|सीधा दृश्य|正位视图|Gerade Ansicht|صورة مستقيمة|Vue droite
sample|Cargar ejemplo de entrenamiento|Загрузить обучающий пример|प्रशिक्षण उदाहरण लोड करें|加载训练示例|Trainingsbeispiel laden|تحميل مثال من بيانات التدريب|Charger l’exemple d’entraînement
estimate|Estimar forma 3D |Оценить 3D-форму |3D आकृति का अनुमान लगाएँ |估算三维形态 |3D-Form schätzen |تقدير الشكل ثلاثي الأبعاد |Estimer la forme 3D 
privacy|Los archivos se procesan localmente. No cargues datos de pacientes. El manifiesto sirve para reproducibilidad; no es un registro clínico DICOM.|Файлы обрабатываются локально. Не загружайте данные пациентов. Манифест нужен для воспроизводимости, это не клиническая запись DICOM.|फ़ाइलों की प्रोसेसिंग स्थानीय रूप से होती है। रोगियों का डेटा अपलोड न करें। मैनिफ़ेस्ट दोहराव के लिए है, DICOM नैदानिक रिकॉर्ड नहीं।|文件仅在本地处理。请勿上传患者数据。清单用于复现，不是DICOM临床记录。|Dateien werden lokal verarbeitet. Laden Sie keine Patientendaten hoch. Das Manifest dient der Reproduzierbarkeit und ist kein klinischer DICOM-Datensatz.|تُعالَج الملفات على جهازك. لا تُحمّل بيانات المرضى. سجل التصدير مخصّص لإعادة إنتاج النتيجة، وليس سجل DICOM سريريًا.|Les fichiers sont traités localement. Ne chargez pas de données de patients. Le manifeste sert à la reproductibilité ; ce n’est pas un dossier clinique DICOM.
result|Estimación de forma|Оценка формы|आकृति का अनुमान|形态估算|Formschätzung|الشكل المقدّر|Forme estimée
rotate|Arrastra para girar · desplaza para acercar|Перетащите для поворота · прокрутите для приближения|घुमाने के लिए खींचें · ज़ूम के लिए स्क्रॉल करें|拖动旋转 · 滚动缩放|Ziehen zum Drehen · Scrollen zum Zoomen|اسحب للتدوير ومرّر للتكبير أو التصغير|Glissez pour pivoter, faites défiler pour zoomer
fallback|Vista estática · se requiere WebGL para girar|Статический вид · для вращения нужен WebGL|स्थिर दृश्य · घुमाने के लिए WebGL चाहिए|静态预览 · 旋转需要 WebGL|Statische Vorschau · Zum Drehen ist WebGL erforderlich|معاينة ثابتة · التدوير يتطلب WebGL|Aperçu statique · WebGL requis pour la rotation
canvas|Estimación tridimensional interactiva|Интерактивная трёхмерная оценка формы|इंटरैक्टिव त्रिआयामी आकृति अनुमान|交互式三维形态估算|Interaktive dreidimensionale Formschätzung|عرض تفاعلي للشكل المقدّر ثلاثي الأبعاد|Vue interactive de la forme estimée en 3D
empty|Aquí aparecerá el resultado|Здесь появится результат|आपका परिणाम यहाँ दिखेगा|结果将在此处显示|Hier erscheint Ihr Ergebnis|ستظهر النتيجة هنا|Le résultat apparaîtra ici
emptyhint|Elige radiografías para empezar|Выберите снимки, чтобы начать|शुरू करने के लिए रेडियोग्राफ़ चुनें|请选择X光片以开始|Wählen Sie zum Start Röntgenaufnahmen aus|اختر صور الأشعة للبدء|Choisissez des radiographies pour commencer
noscale|Coordenadas normalizadas · sin escala física|Нормализованные координаты · без физического масштаба|सामान्यीकृत निर्देशांक · बिना भौतिक पैमाने के|归一化坐标 · 无实际尺寸|Normierte Koordinaten · kein realer Maßstab|إحداثيات نسبية · لا يوجد مقياس فعلي|Coordonnées normalisées · sans échelle physique
obj|Descargar OBJ ↓|Скачать OBJ ↓|OBJ डाउनलोड करें ↓|下载 OBJ ↓|OBJ herunterladen ↓|تنزيل OBJ ↓|Télécharger l’OBJ ↓
manifest|Descargar manifiesto ↓|Скачать манифест ↓|मैनिफ़ेस्ट डाउनलोड करें ↓|下载清单 ↓|Manifest herunterladen ↓|تنزيل سجل التصدير ↓|Télécharger le manifeste ↓
`);
const selectors={
 tag:'.top > span',install:'.viewer-install',lang:'.language-picker > span',eyebrow:'.eyebrow',h1:'.intro h1',h1em:'.intro h1 em',intro:'.intro p:not(.eyebrow)',
 research:'.disclosure > strong',scope:'.disclosure > strong + p',guide:'#guided-capture h2',
 rad:'.input-column h2',radhelp:'.input-column h2 + p',
 a:'label:has(#view-a)',b:'label:has(#view-b)',c:'label:has(#view-c)',mesial:'label:has(#view-a) span',straight:'label:has(#view-b) span',distal:'label:has(#view-c) span',
 angleA:'label:has(#angle-a)',angleB:'label:has(#angle-b)',angleC:'label:has(#angle-c)',pixel:'label:has(#pixel-spacing)',sdd:'label:has(#sdd)',sod:'label:has(#sod)',presetTwo:'#preset-2',presetThree:'#preset-3',
 metadata:'.metadata h3',metahelp:'.metadata h3 + p',count:'.count-label',
 two:'#view-count option[value="2"]',three:'#view-count option[value="3"]',one:'#view-count option[value="1"]',
 sample:'#sample',estimate:'#reconstruct',privacy:'.privacy',result:'.result-head h2',canvas:['#scene','aria-label'],
 empty:'#empty strong',emptyhint:'#empty span',noscale:'.result-footer > span',obj:'#download',manifest:'#download-manifest'
};
const t=(key,original)=>copy.get(key)?.[langs.indexOf(locale)-1]??original;
const bindings=Object.entries(selectors).map(([key,selector])=>{
 const [query,attr]=[selector].flat();const el=document.querySelector(query);
 if(attr)return {render(){el.setAttribute(attr,t(key,this.original))},original:el.getAttribute(attr)};
 const node=Array.from(el.childNodes).find(n=>n.nodeType===Node.TEXT_NODE&&n.nodeValue.trim());
 return {render(){node.nodeValue=t(key,this.original)+(key==='a'||key==='b'||key==='c'?' ':'')},original:node.nodeValue.trimEnd()};
});
const statusCopy=matrix(`
initial|Carga el ejemplo o elige los archivos correspondientes a las vistas seleccionadas.|Загрузите пример или выберите файлы для выбранного режима.|उदाहरण लोड करें या चुने गए मोड की फ़ाइलें चुनें।|请加载示例或选择当前模式所需的文件。|Laden Sie das Beispiel oder wählen Sie die Dateien für den gewählten Modus aus.|حمّل المثال أو اختر الملفات المناسبة لعدد الصور المحدد.|Chargez l’exemple ou choisissez les fichiers correspondant au mode sélectionné.
choose|Elige los archivos para las vistas seleccionadas.|Выберите файлы для выбранных проекций.|चुने गए दृश्यों की फ़ाइलें चुनें।|请选择所选视图模式所需的文件。|Wählen Sie die Dateien für den gewählten Modus aus.|اختر الملفات المناسبة للصور المحددة.|Choisissez les fichiers correspondant aux vues sélectionnées.
ready|Las vistas seleccionadas están listas para estimar la forma.|Выбранные проекции готовы к оценке формы.|चुने गए दृश्य आकृति अनुमान के लिए तैयार हैं।|所选视图已就绪，可估算形态。|Die ausgewählten Ansichten sind für die Formschätzung bereit.|الصور جاهزة لتقدير الشكل.|Les vues sélectionnées sont prêtes pour l’estimation de la forme.
load|Cargando el ejemplo de entrenamiento ACTA-DIRECT…|Загрузка обучающего примера ACTA-DIRECT…|ACTA-DIRECT प्रशिक्षण उदाहरण लोड हो रहा है…|正在加载 ACTA-DIRECT 训练示例…|ACTA-DIRECT-Trainingsbeispiel wird geladen …|جارٍ تحميل مثال التدريب ACTA-DIRECT…|Chargement de l’exemple d’entraînement ACTA-DIRECT…
loaded|Ejemplo cargado. Vuelve a cargarlo si cambias el protocolo.|Пример загружен. При смене протокола загрузите его заново.|उदाहरण लोड हुआ। प्रोटोकॉल बदलने पर फिर से लोड करें।|示例已加载。更改协议后请重新加载。|Beispiel geladen. Laden Sie es nach einem Protokollwechsel erneut.|تم تحميل المثال. أعد تحميله إذا غيّرت البروتوكول.|Exemple chargé. Rechargez-le si vous changez de protocole.
failed_example|No se pudieron cargar los archivos de ejemplo.|Не удалось загрузить файлы примера.|उदाहरण की फ़ाइलें लोड नहीं हो सकीं।|无法加载示例文件。|Die Beispieldateien konnten nicht geladen werden.|تعذّر تحميل ملفات المثال.|Impossible de charger les fichiers d’exemple.
read|Leyendo imágenes y localizando el diente…|Чтение снимков и поиск зуба…|चित्र पढ़े जा रहे हैं और दाँत का स्थान पता लगाया जा रहा है…|正在读取图像并定位牙齿…|Bilder werden gelesen und der Zahn wird lokalisiert …|جارٍ قراءة الصور وتحديد موضع السن…|Lecture des images et localisation de la dent…
run|Ejecutando el modelo de investigación en el navegador…|Запуск исследовательской модели в браузере…|ब्राउज़र में शोध मॉडल चल रहा है…|正在浏览器中运行研究模型…|Forschungsmodell wird im Browser ausgeführt …|جارٍ تشغيل النموذج البحثي في المتصفح…|Exécution du modèle de recherche dans le navigateur…
two|Protocolo de 2 vistas: A (−10°) y C (+10°). Carga dos radiografías.|Протокол двух проекций: A (−10°) и C (+10°). Загрузите два снимка.|2 दृश्यों का प्रोटोकॉल: A (−10°) और C (+10°)। दो रेडियोग्राफ़ लोड करें।|已选择双视图协议：A（−10°）和 C（+10°）。请加载两张X光片。|Protokoll mit zwei Ansichten: A (−10°) und C (+10°). Laden Sie zwei Röntgenaufnahmen.|تم تحديد الصورتين A (‎−10°) وC (‎+10°). حمّل صورتَي أشعة.|Protocole deux vues : A (−10°) et C (+10°). Chargez deux radiographies.
three|Protocolo de 3 vistas: A (−10°), B (0°) y C (+10°). Carga tres radiografías.|Протокол трёх проекций: A (−10°), B (0°) и C (+10°). Загрузите три снимка.|3 दृश्यों का प्रोटोकॉल: A (−10°), B (0°) और C (+10°)। तीन रेडियोग्राफ़ लोड करें।|已选择三视图协议：A（−10°）、B（0°）和 C（+10°）。请加载三张X光片。|Protokoll mit drei Ansichten: A (−10°), B (0°) und C (+10°). Laden Sie drei Röntgenaufnahmen.|تم تحديد الصور A (‎−10°) وB (‎0°) وC (‎+10°). حمّل ثلاث صور أشعة.|Protocole trois vues : A (−10°), B (0°) et C (+10°). Chargez trois radiographies.
success|Estimación a partir de {n} proyecciones. Resultado normalizado y sin calibración.|Форма оценена по проекциям: {n}. Результат нормализован и не откалиброван.|{n} दृश्यों से आकृति का अनुमान लगाया गया। परिणाम सामान्यीकृत है, कैलिब्रेटेड नहीं।|已用 {n} 张视图估算形态。结果已归一化，未经校准。|Form geschätzt. Verwendete Aufnahmen: {n}. Das Ergebnis ist normiert und nicht kalibriert.|تم تقدير الشكل باستخدام عدد الصور الآتي: {n}. النتيجة بأبعاد نسبية وغير مُعايرة.|Forme estimée à partir de {n} vue(s). Le résultat est normalisé et non calibré.
demo|Ejemplo de entrenamiento ACTA-DIRECT|Обучающий пример ACTA-DIRECT|ACTA-DIRECT प्रशिक्षण उदाहरण|ACTA-DIRECT 训练示例|ACTA-DIRECT-Trainingsbeispiel|مثال تدريب ACTA-DIRECT|Exemple d’entraînement ACTA-DIRECT
error|No se pudo estimar la forma.|Не удалось оценить форму.|आकृति का अनुमान नहीं लगाया जा सका।|无法估算形态。|Die Form konnte nicht geschätzt werden.|تعذّر تقدير الشكل.|Impossible d’estimer la forme.
wasm|El componente Rust no está disponible. Exportación desactivada.|Компонент Rust недоступен. Экспорт отключён.|Rust घटक उपलब्ध नहीं है। निर्यात बंद है।|Rust 组件不可用，已禁用导出。|Die Rust-Komponente ist nicht verfügbar. Der Export ist deaktiviert.|مكوّن Rust غير متاح. التصدير معطّل.|Le composant Rust est indisponible. L’exportation est désactivée.
missing|Falta una proyección requerida.|Отсутствует обязательная проекция.|ज़रूरी प्रक्षेप नहीं है।|缺少必需的投影视图。|Eine benötigte Projektion fehlt.|إحدى صور الأشعة المطلوبة غير موجودة.|Une projection nécessaire est manquante.
angle|Usa vistas con ángulos dentro de ±2° de los indicados.|Углы должны отличаться от номинальных не более чем на ±2°.|दिए गए नाममात्र कोणों से ±2° के भीतर के दृश्य इस्तेमाल करें।|请使用标称角度 ±2° 范围内的视图。|Die Winkel dürfen höchstens ±2° von den angegebenen Sollwinkeln abweichen.|استخدم صورًا ضمن ±2° من الزوايا المحددة.|Utilisez des vues à ±2° des angles indiqués.
dup|Imágenes duplicadas. Usa proyecciones distintas.|Снимки совпадают. Используйте разные проекции.|चित्र एक जैसे हैं। अलग प्रक्षेप इस्तेमाल करें।|图像内容重复。请使用不同的投影视图。|Identischer Bildinhalt. Verwenden Sie unterschiedliche Projektionen.|محتوى الصور متطابق. اختر إسقاطات مختلفة.|Images identiques. Choisissez des projections différentes.
blank|Proyección en blanco o uniforme. Selecciona otra imagen.|Пустая или однородная проекция. Выберите другой снимок.|प्रक्षेप खाली या एकसमान है। दूसरा चित्र चुनें।|投影视图为空白或灰度均匀。请选择其他图像。|Leere oder gleichförmige Projektion. Wählen Sie ein anderes Bild.|الصورة فارغة أو موحّدة اللون. اختر صورة أخرى.|Projection vide ou uniforme. Choisissez une autre image.
dims|Las proyecciones deben tener las mismas dimensiones.|Размер всех проекций должен совпадать.|सभी प्रक्षेपों का आकार समान होना चाहिए।|投影视图的尺寸必须一致。|Die Projektionen müssen dieselben Abmessungen haben.|يجب أن تكون أبعاد الصور متطابقة.|Les projections doivent avoir les mêmes dimensions.
gray|Usa imágenes en escala de grises de un canal, de al menos 64 × 64 píxeles y hasta 6 megapíxeles.|Используйте одноканальные снимки от 64 × 64 пикселей до 6 мегапикселей.|कम से कम 64 × 64 पिक्सेल और अधिकतम 6 मेगापिक्सेल वाली एक-चैनल ग्रेस्केल छवियाँ चुनें।|请选择至少 64 × 64 像素且不超过 600 万像素的单通道灰度图。|Verwenden Sie einkanalige Graustufenbilder mit mindestens 64 × 64 Pixeln und höchstens 6 Megapixeln.|اختر صورًا رمادية أحادية القناة بحجم لا يقل عن 64 × 64 بكسل ولا يزيد على 6 ميغابكسل.|Utilisez des images en niveaux de gris à un seul canal, de 64 × 64 pixels minimum et 6 mégapixels maximum.
unsigned|Elige imágenes en escala de grises sin valores negativos (0–4095).|Выберите снимок со значениями серого от 0 до 4095.|0 से 4095 के बीच ग्रेस्केल मान वाली छवि चुनें।|请选择灰度值在 0 到 4095 之间的图像。|Wählen Sie ein Bild mit Grauwerten zwischen 0 und 4095.|اختر صورة بقيم رمادية بين 0 و4095.|Choisissez une image dont les niveaux de gris sont compris entre 0 et 4095.
size|Elige imágenes de al menos 64 × 64 píxeles y hasta 6 megapíxeles.|Выберите снимки от 64 × 64 пикселей до 6 мегапикселей.|कम से कम 64 × 64 पिक्सेल और अधिकतम 6 मेगापिक्सेल वाली छवियाँ चुनें।|请选择至少 64 × 64 像素且不超过 600 万像素的图像。|Wählen Sie Bilder mit mindestens 64 × 64 Pixeln und höchstens 6 Megapixeln.|اختر صورًا بحجم لا يقل عن 64 × 64 بكسل ولا يزيد على 6 ميغابكسل.|Choisissez des images de 64 × 64 pixels minimum et 6 mégapixels maximum.
decode|No se pudo leer el archivo. Prueba con otro TIFF en escala de grises, PNG o JPEG.|Не удалось прочитать файл. Выберите другой TIFF в оттенках серого, PNG или JPEG.|फ़ाइल नहीं पढ़ी जा सकी। दूसरी ग्रेस्केल TIFF, PNG या JPEG फ़ाइल चुनें।|无法读取文件。请尝试其他灰度 TIFF、PNG 或 JPEG 文件。|Datei nicht lesbar. Wählen Sie eine andere Graustufen-TIFF-, PNG- oder JPEG-Datei.|تعذّرت قراءة الملف. جرّب ملف TIFF رمادي أو PNG أو JPEG آخر.|Fichier illisible. Essayez un autre TIFF en niveaux de gris, PNG ou JPEG.
number|Introduce un número válido en los metadatos de adquisición.|Введите корректное число в метаданных съёмки.|इमेजिंग मेटाडेटा के लिए मान्य संख्या दर्ज करें।|请在采集元数据中输入有效数字。|Geben Sie eine gültige Zahl für die Aufnahmemetadaten ein.|أدخل رقمًا صالحًا في بيانات الالتقاط.|Saisissez un nombre valide dans les métadonnées d’acquisition.
angleMissing|Introduce el ángulo de cada vista cargada.|Укажите угол каждой загруженной проекции.|अपलोड किए गए हर दृश्य का कोण दर्ज करें।|请输入每张已加载视图的角度。|Geben Sie für jede geladene Ansicht den Winkel ein.|أدخل زاوية كل صورة حمّلتها.|Saisissez l’angle de chaque vue chargée.
spacing|El espaciado de píxeles debe ser mayor que 0 y como máximo de 10 mm.|Шаг пикселя должен быть больше 0 и не превышать 10 мм.|पिक्सेल अंतर 0 से अधिक और 10 mm तक होना चाहिए।|像素间距必须大于 0 且不超过 10 毫米。|Der Pixelabstand muss größer als 0 und höchstens 10 mm sein.|يجب أن يكون تباعد البكسلات أكبر من صفر وألا يتجاوز 10 مم.|L’espacement des pixels doit être supérieur à 0 et inférieur ou égal à 10 mm.
positive|Las distancias a la fuente deben ser positivas.|Расстояния от источника должны быть положительными.|स्रोत से दूरी शून्य से अधिक होनी चाहिए।|源距离必须大于 0。|Die Abstände zur Quelle müssen größer als 0 sein.|يجب أن تكون المسافات من المصدر أكبر من صفر.|Les distances à la source doivent être strictement positives.
geometry|La distancia fuente–objeto debe ser menor que la distancia fuente–detector.|Расстояние от источника до объекта должно быть меньше, чем до детектора.|स्रोत से वस्तु की दूरी, स्रोत से डिटेक्टर की दूरी से कम होनी चाहिए।|源到物体的距离必须小于源到探测器的距离。|Der Abstand von der Quelle zum Objekt muss kleiner sein als der Abstand zum Detektor.|يجب أن تكون المسافة من المصدر إلى الجسم أقل منها إلى الكاشف.|La distance source–objet doit être inférieure à la distance source–détecteur.
recheck|Comprueba los archivos y los metadatos o prueba el ejemplo incluido.|Проверьте файлы и метаданные или загрузите встроенный пример.|फ़ाइलें और मेटाडेटा जाँचें या शामिल उदाहरण आज़माएँ।|请检查文件和元数据，或尝试内置示例。|Prüfen Sie Dateien und Metadaten oder versuchen Sie es mit dem mitgelieferten Beispiel.|راجع الملفات وبيانات الالتقاط أو جرّب المثال المرفق.|Vérifiez les fichiers et les métadonnées, ou essayez l’exemple fourni.
`);
const statusKeys=new Map([
 ['Load the example or choose the files for your view mode.','initial'],
 ['Choose files for the selected view mode.','choose'],
 ['Ready to estimate a shape from the selected views.','ready'],
 ['Loading the ACTA-DIRECT training example…','load'],
 ['Example loaded. Reload after changing protocols.','loaded'],
 ['Could not load the example files.','failed_example'],
 ['Reading images and locating the tooth…','read'],
 ['Running the research checkpoint in your browser…','run'],
 ['2-view protocol selected: views A (−10°) and C (+10°). Load two radiographs.','two'],
 ['3-view protocol selected: views A (−10°), B (0°) and C (+10°). Load three radiographs.','three'],
 ['Rust mesh validator unavailable. Export disabled.','wasm'],
 ['Rust surface builder unavailable. Export disabled.','wasm'],
 ['Missing required projection.','missing'],
 ['Use views within ±2° of the nominal angles shown.','angle'],
 ['Duplicate image content. Use distinct projections.','dup'],
 ['Blank or flat projection. Select a different image.','blank'],
 ['Use projections of the same dimensions.','dims'],
 ['All supplied views used for the estimate must have identical dimensions.','dims'],
 ["Each image must be one grayscale channel, at least 64×64, and under 6 megapixels.", "gray"],
 ["Expected unsigned grayscale intensities.", "unsigned"],
 ["Each image must be at least 64×64 and under 6 megapixels.", "size"],
 ["Enter a valid number for the acquisition metadata.", "number"],
 ["Enter the angle for each supplied view.", "angleMissing"],
 ["Pixel spacing must be greater than 0 and at most 10 mm.", "spacing"],
 ["Source distances must be positive.", "positive"],
 ["Source–object distance must be smaller than source–detector distance.", "geometry"],
]);
const ts=(key,original)=>statusCopy.get(key)?.[langs.indexOf(locale)-1]??original;
function translateStatus(value) {
 if(locale==='en')return value;
 const exact=statusKeys.get(value);
 if(exact)return ts(exact,value);
 const estimated=value.match(/^Shape estimated from ([123]) views?( · ACTA-DIRECT training example)?\. Output is normalized and uncalibrated\.$/);
 if(estimated)return ts('success',value).replace('{n}',estimated[1])+(estimated[2]?' · '+ts('demo',estimated[2]):'');
 if(value.startsWith('Unable to estimate shape. ')){
   const detail=value.slice('Unable to estimate shape. '.length);
   // Keep recovery copy localizable and avoid displaying raw dependency errors.
   const prefix='Could not decode the file as grayscale TIFF, PNG, or JPEG. ';
   const errorKey=detail.startsWith(prefix)
     ? statusKeys.get(detail.slice(prefix.length))??'decode'
     : statusKeys.get(detail)??'recheck';
   return ts('error','Unable to estimate shape.')+' '+ts(errorKey,'Check your files.');
 }
 return value;
}
function bindPresentation(id,translate){
 const el=document.getElementById(id);
 let original=el.textContent, shown=original;
 const render=()=>{
  if(el.textContent!==shown)original=el.textContent;
  shown=translate(original);
  if(el.textContent!==shown)el.textContent=shown;
 };
 new MutationObserver(render).observe(el,{childList:true,characterData:true,subtree:true});
 return render;
}
const statuses=bindPresentation('status',translateStatus);
const viewer=bindPresentation('viewer-instructions',value=>t(value.startsWith('Static preview')?'fallback':'rotate',value));
const sourceLang=(candidate='')=>langs.find(value=>value.toLowerCase()===candidate.toLowerCase())??(candidate.toLowerCase()==='zh'?'zh-Hans':'en');
const title=document.title;
function applyLanguage(language){
 locale=sourceLang(language);
 field.value=locale;document.documentElement.lang=locale;
 document.documentElement.dir=locale==='ar'?'rtl':'ltr';
 const install=new URL(document.querySelector('.viewer-install').href);
 install.searchParams.set('lang',locale);
 document.querySelector('.viewer-install').href=install.href;
 document.title=locale==='en'?title:'ProCAD · '+t('result','Shape estimate');
 const note=document.querySelector('#language-scope');
 note.hidden=locale==='en';note.textContent=t('scopeNote','');
 for(const id of ['pixel-spacing','sdd','sod'])document.getElementById(id).placeholder=t('optional','optional');
 bindings.forEach(b=>b.render());statuses();viewer();
}
field.addEventListener('change',()=>{
 applyLanguage(field.value);
 const url=new URL(location.href);
 if(locale==='en')url.searchParams.delete('lang');else url.searchParams.set('lang',locale);
 history.replaceState(null,'',url);
});
applyLanguage(new URL(location.href).searchParams.get('lang')??'');

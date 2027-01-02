# dsh-click

> मॉडल को स्क्रीन देखने और कार्रवाई करने की सुविधा दें—हर परिवर्तनकारी कदम के लिए अनुमोदन आवश्यक है, और हर अवलोकन व क्रिया ऑडिट की जाती है।

[简体中文](README.md) · [English](README-en.md) · [繁體中文](README-zh-TW.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · **हिन्दी** · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

[![npm](https://img.shields.io/npm/v/dsh-click?style=flat-square&labelColor=2B3245&color=CB3837)](https://www.npmjs.com/package/dsh-click) [![CI](https://img.shields.io/github/actions/workflow/status/PerryLink/dsh-click/ci.yml?branch=main&label=CI&style=flat-square&labelColor=2B3245)](https://github.com/PerryLink/dsh-click/actions/workflows/ci.yml) [![License](https://img.shields.io/badge/license-Apache--2.0-3366CC?style=flat-square&labelColor=2B3245)](LICENSE) [![npm downloads](https://img.shields.io/npm/dm/dsh-click?style=flat-square&labelColor=2B3245&color=CB3837)](https://www.npmjs.com/package/dsh-click) [![dshfind](https://dshfind.com/api/badge/PerryLink/dsh-click?metric=downloads)](https://dshfind.com/plugins/PerryLink/dsh-click?ref=badge)

```sh
dsh plugin --profile web add dsh-click
```

> सामुदायिक प्लगइन, DeepSeek से संबद्ध नहीं। मुख्य रिपॉजिटरी: [PerryLink/dsh-click](https://github.com/PerryLink/dsh-click) ([Gitee मिरर](https://gitee.com/perrylink/dsh-click))।

<!-- automd:npm-downloads -->
> npm कुल डाउनलोड: **25,761** (2026-08-16 से 2026-12-21, [आधिकारिक API](https://api.npmjs.org/downloads/point/2026-08-16:2026-12-21/dsh-click); npm आधिकारिक गणना, CI/मिरर/बॉट सहित)
<!-- /automd:npm-downloads -->

## परिचय

`dsh-click` DeepSeek Harness के लिए एक Windows-नेटिव डेस्कटॉप नियंत्रण प्लगइन है। यह Windows UI Automation (UIA) एक्सेसिबिलिटी ट्री और विंडो स्क्रीनशॉट उपलब्ध कराता है ताकि मॉडल डेस्कटॉप की स्थिति देख सकें, और फिर अनुमोदन-नियंत्रित क्लिक, टाइप, स्क्रॉल, कीबोर्ड शॉर्टकट और ऐप लॉन्च क्रियाएं निष्पादित करता है तथा प्रत्येक अवलोकन और क्रिया को सत्र ऑडिट इवेंट में दर्ज करता है।

> आधिकारिक अंतर्निहित Computer Use (`ui-cua`) से संबंध: DSH `0.3.0-rc.3` से Windows और macOS पर अंतर्निहित `ui-cua` डिफ़ॉल्ट रूप से सक्षम है। `dsh-click` तीन सुरक्षा गारंटियों में अलग है: `basedOn` नवीनता अस्वीकृति, दोहरी प्रक्रिया-पहचान जांच (`PROCESS_CHANGED`), और गैर-दखलंदाज़ी फ़ोकस नीति (`focusFallback: never`)। यदि अंतर्निहित `ui-cua` पर्याप्त हो तो यह प्लगइन छोड़ सकते हैं; अंतर्निहित `ui-cua` बंद करने के लिए प्रोफ़ाइल पैच में `ui-cua` का `config.enabled: false` सेट करें।

## त्वरित शुरुआत

1. लक्ष्य प्रोफ़ाइल में प्लगइन इंस्टॉल करें:

```sh
dsh plugin --profile web add dsh-click
```

2. DSH प्रोफ़ाइल को पुनरारंभ करें ताकि 9 अवलोकन और क्रिया टूल पंजीकृत हो जाएं।
3. मॉडल से पहले `app_list` या `screen_read` चलाकर विंडो हैंडल और `observationId` प्राप्त करने को कहें, फिर उस `observationId` के संदर्भ से अनुमोदन प्रॉम्प्ट के माध्यम से परिवर्तनकारी क्रियाएं निष्पादित करें।

## मुख्य क्षमताएं

- **एक्सेसिबिलिटी ट्री + पिक्सेल दोहरा अवलोकन**: `screen_read` तत्व ID (जैसे `e12`, `e13`) के साथ संरचित Windows UIA कंट्रोल ट्री प्राप्त करता है, जबकि `screen_shot` विंडो या स्क्रीन की छवि लेता है—टेक्स्ट-ओनली और मल्टीमॉडल दोनों मॉडलों के लिए उपयोगी।
- **`basedOn` नवीनता गेट**: हर परिवर्तनकारी क्रिया को हाल के `observationId` का संदर्भ देना होता है; यदि विंडो के पिक्सेल या एक्सेसिबिलिटी ट्री में बड़ा बदलाव हुआ हो, तो पुनः अवलोकन तक क्रिया अस्वीकृत हो जाती है।
- **दोहरी प्रक्रिया-पहचान जांच**: क्रिया निष्पादित करने से पहले हेल्पर प्रक्रिया PID और एक्ज़ीक्यूटेबल इमेज पथ दोनों की पुष्टि करता है; किसी भी बेमेल पर तुरंत `PROCESS_CHANGED` लौटाया जाता है।
- **गैर-दखलंदाज़ी फ़ोकस और अनुमोदन सुरक्षा**: `focusFallback` का डिफ़ॉल्ट `never` है ताकि बैकग्राउंड कार्य कीबोर्ड फ़ोकस न छीनें; सभी परिवर्तनकारी टूल डिफ़ॉल्ट रूप से `requireApproval: true` रखते हैं और `dsh-click/observed` व `dsh-click/action` ऑडिट इवेंट उत्सर्जित करते हैं।

## कार्यप्रणाली

![dsh-click वर्कफ़्लो: screen_read द्वारा Windows एक्सेसिबिलिटी तत्व पढ़कर observationId बनाया जाता है; परिवर्तनकारी क्रियाएं basedOn के साथ नवीनता, अनुमोदन और प्रक्रिया-पहचान गेट से होकर Windows UIA हेल्पर द्वारा चलती हैं और ऑडिट इवेंट लॉग करती हैं](docs/assets/dsh-click-flow-v5-light.svg)

प्रत्येक इंटरैक्शन अवलोकन → सत्यापन → अनुमोदन → निष्पादन → ऑडिट चक्र का पालन करता है। रीड-ओनली टूल टाइमस्टैम्प और स्नैपशॉट सारांश के साथ `observationId` बनाते हैं; परिवर्तनकारी टूल Windows UIA हेल्पर चलाने से पहले अवलोकन आयु (`maxObservationAgeMs`), पिक्सेल/ट्री बदलाव (`staleCheckPixels` / `staleCheckTree`), प्रक्रिया पहचान और उपयोगकर्ता अनुमोदन जांचते हैं तथा सत्र लॉग में ऑडिट रिकॉर्ड जोड़ते हैं।

## कमांड, टूल और UI

| टूल | प्रकार | अनुमोदन | उद्देश्य |
|---|---|---|---|
| `screen_shot` | रीड-ओनली | नहीं | विंडो या स्क्रीन की छवि कैप्चर करता है और `observationId` बनाता है |
| `screen_read` | रीड-ओनली | नहीं | लक्ष्य विंडो का Windows UIA एक्सेसिबिलिटी कंट्रोल ट्री पढ़ता है |
| `screen_find` | रीड-ओनली | नहीं | नाम, कंट्रोल प्रकार या गुण के आधार पर विंडो के भीतर कंट्रोल खोजता है |
| `app_list` | रीड-ओनली | नहीं | डेस्कटॉप की दृश्यमान विंडो, शीर्षक और प्रक्रिया मेटाडेटा सूचीबद्ध करता है |
| `click` | परिवर्तनकारी | हां | `basedOn` अवलोकन के संदर्भ से कंट्रोल या निर्देशांक पर क्लिक करता है |
| `type` | परिवर्तनकारी | हां | लक्ष्य कंट्रोल में टेक्स्ट टाइप करता है |
| `scroll` | परिवर्तनकारी | हां | लक्ष्य विंडो या कंट्रोल क्षेत्र के भीतर स्क्रॉल करता है |
| `key` | परिवर्तनकारी | हां | कीबोर्ड शॉर्टकट या विशेष कुंजियां भेजता है |
| `app_launch` | परिवर्तनकारी | हां | स्थानीय डेस्कटॉप एप्लिकेशन लॉन्च करता है |

## कॉन्फ़िगरेशन

नीचे 8 सबसे सामान्य कॉन्फ़िगरेशन कुंजियां दी गई हैं। सभी 17 कुंजियों, प्रकारों और डिफ़ॉल्ट मानों के लिए [docs/configuration.md](docs/configuration.md) देखें।

| कुंजी | प्रकार | डिफ़ॉल्ट | विवरण |
|---|---|---|---|
| `requireApproval` | `boolean` | `true` | प्रत्येक परिवर्तनकारी क्रिया के लिए स्पष्ट उपयोगकर्ता अनुमोदन आवश्यक है |
| `autoApproveWindows` | `string[]` | `[]` | अनुमोदन प्रॉम्प्ट से मुक्त विंडो शीर्षक या प्रक्रियाओं की अनुमति सूची |
| `focusFallback` | `'never' \| 'restore' \| 'steal'` | `'never'` | जब लक्ष्य विंडो अग्रभूमि में न हो तो फ़ोकस नीति |
| `imageMode` | `'auto' \| 'always' \| 'never'` | `'auto'` | अवलोकनों के साथ स्क्रीनशॉट पेलोड संलग्न करने की नीति |
| `staleCheckPixels` | `boolean` | `true` | क्रिया से पहले जांचता है कि लक्ष्य क्षेत्र के पिक्सेल बदले तो नहीं हैं |
| `staleCheckTree` | `boolean` | `true` | क्रिया से पहले जांचता है कि एक्सेसिबिलिटी ट्री बदला तो नहीं है |
| `maxObservationAgeMs` | `number` | `15000` | किसी `observationId` के पुन: उपयोग की अधिकतम अवधि (ms) |
| `auditSessionEvents` | `boolean` | `true` | सत्र लॉग में अवलोकन और क्रिया ऑडिट इवेंट जोड़ता है |

## सुरक्षा सीमाएं, अनुमतियां और ज्ञात सीमाएं

- **घोषित अनुमतियां**: `fs:read`, `subprocess:spawn` (Windows UIA हेल्पर के लिए), `session:append`, `network:none`, `native-code:none`।
- **प्लेटफ़ॉर्म दायरा**: केवल Windows (`platforms: ["win32"]`), Windows UI Automation पर आधारित; macOS या Linux पर सक्रिय नहीं होता।
- **UIPI अलगाव**: सामान्य Windows विशेषाधिकारों के अंतर्गत DSH उच्चाधिकार प्राप्त (Administrator/UAC) विंडो में क्लिक या कीस्ट्रोक नहीं भेज सकता।
- **स्क्रीनशॉट**: अभी वास्तविक डेस्कटॉप कैप्चर शामिल नहीं हैं; नियंत्रित परिवेश में एकत्र किए जाने के बाद जोड़े जाएंगे।

## संगतता

<!-- automd:compat -->
DSH `>=0.4.0-rc.1 <0.5.0-0` · Node `>=24.9.0 <25 || >=26.13.1` · प्लेटफ़ॉर्म `win32` · प्रोटोकॉल `harness-profile` · लाइसेंस `Apache-2.0`
<!-- automd:compat -->

## एक्सटेंशन और उन्नत उपयोग

- **सीमित स्वतः-अनुमोदन**: समर्पित टेस्ट हार्नेस या दोहराए जाने वाले फ़ॉर्म विंडो के लिए `autoApproveWindows` कॉन्फ़िगर करें और शेष डेस्कटॉप विंडो पर सख्त अनुमोदन बनाए रखें।
- **सत्र ऑडिट रीप्ले**: `auditSessionEvents` सक्षम होने पर `dsh-click/observed` और `dsh-click/action` इवेंट बाद के निरीक्षण और अनुपालन समीक्षा के लिए सत्र लॉग में सुरक्षित रहते हैं।

## सामान्य प्रश्न (FAQ)

**प्र: क्या `dsh-click` और आधिकारिक अंतर्निहित `ui-cua` एक साथ चल सकते हैं?**
वे एक-दूसरे को क्रैश नहीं करेंगे, लेकिन उनके टूल ओवरलैप होते हैं। यदि आप `dsh-click` के `basedOn` नवीनता गेट और दोहरी प्रक्रिया-पहचान जांच को प्राथमिकता देते हैं, तो प्रोफ़ाइल पैच में `ui-cua` के लिए `config.enabled: false` सेट करें।

**प्र: मेरा क्लिक `PROCESS_CHANGED` या पुरानी अवलोकन त्रुटि के साथ क्यों अस्वीकृत हुआ?**
`screen_read` / `screen_shot` और परिवर्तनकारी कॉल के बीच लक्ष्य विंडो की प्रक्रिया बदल गई, दृश्य/संरचना में बदलाव हुआ या `maxObservationAgeMs` सीमा पार हो गई। पुनः अवलोकन करके प्रयास करें।

## इकोसिस्टम और अंतरसंचालनीयता

`dsh-click` PerryLink DSH प्लगइन परिवार का हिस्सा है और मेमोरी, प्रॉम्प्ट व वर्कफ़्लो प्लगइन के साथ सहजता से काम करता है। सभी 99 प्लगइन की सूची [docs/family.md](docs/family.md) में देखें।

## विकास और लाइसेंस

```sh
pnpm install
pnpm run check
```

[Apache-2.0](LICENSE) लाइसेंस के अंतर्गत उपलब्ध।

<!-- automd:footer -->

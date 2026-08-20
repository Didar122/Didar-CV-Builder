/* templates/ku/minimal.js
   Auto-generated from minimal.json — edit the .json, then re-run add-template.bat */
window.DIDAR_TEMPLATES = window.DIDAR_TEMPLATES || { ku: {}, en: {} };
window.DIDAR_TEMPLATES.ku["minimal"] = {
  "id": "template_minimal",
  "name": "سیڤی سادە (Minimal)",
  "description": "دیزاینی سادە و پاک بۆ خوێندنەوەی ئاسان و ڕوون",
  "thumbnail": "templates/minimal.png",
  "category": "minimal",
  "pageSize": "A4",
  "orientation": "portrait",
  "document": {
    "version": 1,
    "settings": {
      "pageSize": "A4",
      "width": 210,
      "height": 297,
      "unit": "mm",
      "defaultDirection": "rtl",
      "defaultFont": "Vazirmatn"
    },
    "pages": [
      {
        "id": "page_1",
        "background": "#ffffff",
        "elements": [
          "min_name", "min_title", "min_contact", "min_divider",
          "min_profile_h", "min_profile_t", "min_exp_h", "min_exp_t",
          "min_edu_h", "min_edu_t", "min_skills_h", "min_skills_t"
        ]
      }
    ],
    "elementsMap": {
      "min_name": {
        "id": "min_name", "type": "heading", "x": 15, "y": 15, "width": 180, "height": 14, "zIndex": 2,
        "style": { "fontFamily": "Vazirmatn", "fontSize": 24, "fontWeight": 800, "color": "#0f172a", "align": "center", "dir": "rtl" },
        "content": { "text": "ئەحمەد سەباح" }
      },
      "min_title": {
        "id": "min_title", "type": "text", "x": 15, "y": 29, "width": 180, "height": 8, "zIndex": 2,
        "style": { "fontFamily": "Vazirmatn", "fontSize": 11, "fontWeight": 600, "color": "#475569", "align": "center", "dir": "rtl" },
        "content": { "text": "ئەندازیاری کۆمپیوتەر و پرۆگرامساز" }
      },
      "min_contact": {
        "id": "min_contact", "type": "text", "x": 15, "y": 38, "width": 180, "height": 8, "zIndex": 2,
        "style": { "fontFamily": "Vazirmatn", "fontSize": 9, "color": "#64748b", "align": "center", "dir": "rtl" },
        "content": { "text": "📧 ahmed@example.com  •  📞 0750-111-2233  •  📍 هەولێر، کوردستان" }
      },
      "min_divider": {
        "id": "min_divider", "type": "shape", "x": 15, "y": 48, "width": 180, "height": 1, "zIndex": 1,
        "style": { "backgroundColor": "#e2e8f0", "borderRadius": 0 }
      },
      "min_profile_h": {
        "id": "min_profile_h", "type": "heading", "x": 15, "y": 55, "width": 180, "height": 8, "zIndex": 2,
        "style": { "fontFamily": "Vazirmatn", "fontSize": 12, "fontWeight": 800, "color": "#0f172a", "align": "right", "dir": "rtl" },
        "content": { "text": "دەربارەی من" }
      },
      "min_profile_t": {
        "id": "min_profile_t", "type": "text", "x": 15, "y": 64, "width": 180, "height": 22, "zIndex": 2,
        "style": { "fontFamily": "Vazirmatn", "fontSize": 9.5, "lineHeight": 1.6, "color": "#334155", "align": "right", "dir": "rtl" },
        "content": { "text": "ئەندازیاری پرۆگرامسازی لێهاتوو بە زیاتر لە ٥ ساڵ ئەزموون لە دروستکردنی سیستەمەکانی وێب و ئەپڵیکەیشن بە سەرکەوتوویی." }
      },
      "min_exp_h": {
        "id": "min_exp_h", "type": "heading", "x": 15, "y": 92, "width": 180, "height": 8, "zIndex": 2,
        "style": { "fontFamily": "Vazirmatn", "fontSize": 12, "fontWeight": 800, "color": "#0f172a", "align": "right", "dir": "rtl" },
        "content": { "text": "ئەزموونی کاری" }
      },
      "min_exp_t": {
        "id": "min_exp_t", "type": "text", "x": 15, "y": 101, "width": 180, "height": 65, "zIndex": 2,
        "style": { "fontFamily": "Vazirmatn", "fontSize": 9.5, "lineHeight": 1.6, "color": "#334155", "align": "right", "dir": "rtl" },
        "content": { "text": "کۆمپانیای تەکنەلۆژیای داهاتوو، هەولێر\n۲۰۲۱ – ئێستا | گەشەپێدەری باڵای وێب\n• دروستکردنی پلاتفۆرمی کارگێڕی بەکارهێنراو لەلایەن ٥۰،۰۰۰ بەکارهێنەر.\n\nکۆمپانیای سۆفتوێر دیزاین، سلێمانی\n۲۰۱۹ – ۲۰۲۱ | گەشەپێدەری بەرنامەکان\n• گەشەپێدانی ئەپڵیکەیشنی مۆبایل و داتابەیس." }
      },
      "min_edu_h": {
        "id": "min_edu_h", "type": "heading", "x": 15, "y": 172, "width": 180, "height": 8, "zIndex": 2,
        "style": { "fontFamily": "Vazirmatn", "fontSize": 12, "fontWeight": 800, "color": "#0f172a", "align": "right", "dir": "rtl" },
        "content": { "text": "زانست و پەروەردە" }
      },
      "min_edu_t": {
        "id": "min_edu_t", "type": "text", "x": 15, "y": 181, "width": 180, "height": 22, "zIndex": 2,
        "style": { "fontFamily": "Vazirmatn", "fontSize": 9.5, "lineHeight": 1.6, "color": "#334155", "align": "right", "dir": "rtl" },
        "content": { "text": "زانکۆی ئەمەریکی لە عێراق - سلێمانی\nدەرچوو: ۲۰۱۹ | بەکالۆریۆس لە زانستی کۆمپیوتەر." }
      },
      "min_skills_h": {
        "id": "min_skills_h", "type": "heading", "x": 15, "y": 208, "width": 180, "height": 8, "zIndex": 2,
        "style": { "fontFamily": "Vazirmatn", "fontSize": 12, "fontWeight": 800, "color": "#0f172a", "align": "right", "dir": "rtl" },
        "content": { "text": "توانست و لێهاتووییەکان" }
      },
      "min_skills_t": {
        "id": "min_skills_t", "type": "text", "x": 15, "y": 217, "width": 180, "height": 25, "zIndex": 2,
        "style": { "fontFamily": "Vazirmatn", "fontSize": 9.5, "lineHeight": 1.6, "color": "#334155", "align": "right", "dir": "rtl" },
        "content": { "text": "JavaScript • React • Node.js • Python • SQL • Git • Web Architecture" }
      }
    }
  }
}
;

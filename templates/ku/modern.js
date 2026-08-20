/* templates/ku/modern.js
   Auto-generated from modern.json — edit the .json, then re-run add-template.bat */
window.DIDAR_TEMPLATES = window.DIDAR_TEMPLATES || { ku: {}, en: {} };
window.DIDAR_TEMPLATES.ku["modern"] = {
  "id": "template_modern",
  "name": "سیڤی مۆدێرن (Modern)",
  "description": "دیزاینی هاوچەرخ بە سەرپەڕەی ڕەنگاوڕەنگ و ستوونی ڕێکخراو",
  "thumbnail": "templates/modern.png",
  "category": "modern",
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
          "m_header_bg", "m_header_bar", "m_photo", "m_name", "m_title",
          "m_contact", "m_profile_h", "m_profile_t", "m_exp_h", "m_exp_t",
          "m_edu_h", "m_edu_t", "m_skills_h", "m_skills_t"
        ]
      }
    ],
    "elementsMap": {
      "m_header_bg": {
        "id": "m_header_bg", "type": "shape", "x": 0, "y": 0, "width": 210, "height": 55, "zIndex": 1,
        "style": { "backgroundColor": "#1e1b4b", "borderRadius": 0 }
      },
      "m_header_bar": {
        "id": "m_header_bar", "type": "shape", "x": 0, "y": 55, "width": 210, "height": 4, "zIndex": 2,
        "style": { "backgroundColor": "#6366f1", "borderRadius": 0 }
      },
      "m_photo": {
        "id": "m_photo", "type": "image", "x": 160, "y": 8, "width": 40, "height": 40, "zIndex": 3,
        "style": { "borderRadius": 50, "borderWidth": 2, "borderColor": "#ffffff" },
        "content": { "src": "assets/images/profile2.png", "alt": "ئادەم فڵێتچەر" }
      },
      "m_name": {
        "id": "m_name", "type": "heading", "x": 10, "y": 10, "width": 145, "height": 14, "zIndex": 4,
        "style": { "fontFamily": "Vazirmatn", "fontSize": 22, "fontWeight": 800, "color": "#ffffff", "align": "right", "dir": "rtl" },
        "content": { "text": "ئادەم فڵێتچەر" }
      },
      "m_title": {
        "id": "m_title", "type": "text", "x": 10, "y": 25, "width": 145, "height": 8, "zIndex": 4,
        "style": { "fontFamily": "Vazirmatn", "fontSize": 11, "fontWeight": 600, "color": "#a5b4fc", "align": "right", "dir": "rtl" },
        "content": { "text": "دیزاینەری گرافیک و براندینگ" }
      },
      "m_contact": {
        "id": "m_contact", "type": "text", "x": 10, "y": 36, "width": 145, "height": 14, "zIndex": 4,
        "style": { "fontFamily": "Vazirmatn", "fontSize": 9, "color": "#cbd5e1", "align": "right", "dir": "rtl" },
        "content": { "text": "📧 adam@example.com  •  📞 0770-987-6543  •  📍 سلێمانی، کوردستان" }
      },
      "m_profile_h": {
        "id": "m_profile_h", "type": "heading", "x": 10, "y": 68, "width": 190, "height": 9, "zIndex": 4,
        "style": { "fontFamily": "Vazirmatn", "fontSize": 13, "fontWeight": 800, "color": "#1e1b4b", "align": "right", "dir": "rtl" },
        "content": { "text": "دەربارەی من" }
      },
      "m_profile_t": {
        "id": "m_profile_t", "type": "text", "x": 10, "y": 78, "width": 190, "height": 22, "zIndex": 4,
        "style": { "fontFamily": "Vazirmatn", "fontSize": 9.5, "lineHeight": 1.6, "color": "#334155", "align": "right", "dir": "rtl" },
        "content": { "text": "دیزاینەری گرافیکی داهێنەر بە ٦ ساڵ ئەزموون لە دروستکردنی ناسنامەی بصری، دیزاینی براندینگ، و پەڕەی وێبی هاوچەرخ. خاوەنی خەڵاتی باشترین دیزاینی ساڵ." }
      },
      "m_exp_h": {
        "id": "m_exp_h", "type": "heading", "x": 10, "y": 108, "width": 190, "height": 9, "zIndex": 4,
        "style": { "fontFamily": "Vazirmatn", "fontSize": 13, "fontWeight": 800, "color": "#1e1b4b", "align": "right", "dir": "rtl" },
        "content": { "text": "ئەزموونی کاری" }
      },
      "m_exp_t": {
        "id": "m_exp_t", "type": "text", "x": 10, "y": 118, "width": 190, "height": 70, "zIndex": 4,
        "style": { "fontFamily": "Vazirmatn", "fontSize": 9.5, "lineHeight": 1.6, "color": "#334155", "align": "right", "dir": "rtl" },
        "content": { "text": "کۆمپانیای مۆدێرن میدیا، هەولێر\n۲۰۲۰ – ئێستا | دیزاینەری سەرەکی گرافیک\n• پەرەپێدانی ناسنامەی براند بۆ زیاتر لە ۳۰ کۆمپانیای ناوخۆیی و نێودەوڵەتی.\n• سەرپەرشتیکردنی تیمی دیزاین لە بەرهەمهێنانی ڕیکلامەکان.\n\nستۆدیۆی فڵێتچەر، سلێمانی\n۲۰۱۷ – ۲۰۲۰ | دیزاینەری جێبەجێکار\n• دیزاینکردنی لۆگۆ، پۆستەر، و کۆنسێپتی ڕیکلامی دیجیتاڵی." }
      },
      "m_edu_h": {
        "id": "m_edu_h", "type": "heading", "x": 10, "y": 198, "width": 190, "height": 9, "zIndex": 4,
        "style": { "fontFamily": "Vazirmatn", "fontSize": 13, "fontWeight": 800, "color": "#1e1b4b", "align": "right", "dir": "rtl" },
        "content": { "text": "زانست و پەروەردە" }
      },
      "m_edu_t": {
        "id": "m_edu_t", "type": "text", "x": 10, "y": 208, "width": 190, "height": 25, "zIndex": 4,
        "style": { "fontFamily": "Vazirmatn", "fontSize": 9.5, "lineHeight": 1.6, "color": "#334155", "align": "right", "dir": "rtl" },
        "content": { "text": "زانکۆی سلێمانی - کۆلێژی هونەرە جوانەکان\nدەرچوو: ۲۰۱۷ | بەکالۆریۆس لە دیزاینی گرافیک." }
      },
      "m_skills_h": {
        "id": "m_skills_h", "type": "heading", "x": 10, "y": 240, "width": 190, "height": 9, "zIndex": 4,
        "style": { "fontFamily": "Vazirmatn", "fontSize": 13, "fontWeight": 800, "color": "#1e1b4b", "align": "right", "dir": "rtl" },
        "content": { "text": "توانست و لێهاتووییەکان" }
      },
      "m_skills_t": {
        "id": "m_skills_t", "type": "text", "x": 10, "y": 250, "width": 190, "height": 30, "zIndex": 4,
        "style": { "fontFamily": "Vazirmatn", "fontSize": 9.5, "lineHeight": 1.6, "color": "#334155", "align": "right", "dir": "rtl" },
        "content": { "text": "Photoshop • Illustrator • Figma • Branding • UI/UX Design • Typography • Motion Graphics" }
      }
    }
  }
}
;

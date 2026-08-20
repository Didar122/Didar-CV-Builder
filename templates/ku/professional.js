/* templates/ku/professional.js
   Auto-generated from professional.json — edit the .json, then re-run add-template.bat */
window.DIDAR_TEMPLATES = window.DIDAR_TEMPLATES || { ku: {}, en: {} };
window.DIDAR_TEMPLATES.ku["professional"] = {
  "id": "template_professional",
  "name": "سیڤی پیشەیی (Professional)",
  "description": "دیزاینی کلاسیک و پیشەیی بۆ بەڕێوەبەران و ئەندازیاران",
  "thumbnail": "templates/professional.png",
  "category": "professional",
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
          "p_sidebar_bg", "p_photo", "p_name", "p_title", "p_contact_h",
          "p_contact_t", "p_skills_h", "p_skills_t", "p_lang_h", "p_lang_t",
          "p_profile_h", "p_profile_t", "p_exp_h", "p_exp_t", "p_edu_h", "p_edu_t"
        ]
      }
    ],
    "elementsMap": {
      "p_sidebar_bg": {
        "id": "p_sidebar_bg", "type": "shape", "x": 140, "y": 0, "width": 70, "height": 297, "zIndex": 1,
        "style": { "backgroundColor": "#1c1917", "borderRadius": 0 }
      },
      "p_photo": {
        "id": "p_photo", "type": "image", "x": 150, "y": 15, "width": 50, "height": 50, "zIndex": 3,
        "style": { "borderRadius": 50, "borderWidth": 3, "borderColor": "#f59e0b" },
        "content": { "src": "assets/images/profile3.png", "alt": "ڕیچارد سانچێز" }
      },
      "p_name": {
        "id": "p_name", "type": "heading", "x": 10, "y": 15, "width": 125, "height": 14, "zIndex": 4,
        "style": { "fontFamily": "Vazirmatn", "fontSize": 20, "fontWeight": 800, "color": "#1c1917", "align": "right", "dir": "rtl" },
        "content": { "text": "ڕیچارد سانچێز" }
      },
      "p_title": {
        "id": "p_title", "type": "text", "x": 10, "y": 28, "width": 125, "height": 8, "zIndex": 4,
        "style": { "fontFamily": "Vazirmatn", "fontSize": 11, "fontWeight": 600, "color": "#d97706", "align": "right", "dir": "rtl" },
        "content": { "text": "بەڕێوەبەری مارکێتینگ و پڕۆژە" }
      },
      "p_contact_h": {
        "id": "p_contact_h", "type": "heading", "x": 145, "y": 72, "width": 60, "height": 8, "zIndex": 4,
        "style": { "fontFamily": "Vazirmatn", "fontSize": 11, "fontWeight": 800, "color": "#f59e0b", "align": "right", "dir": "rtl" },
        "content": { "text": "پەیوەندی" }
      },
      "p_contact_t": {
        "id": "p_contact_t", "type": "text", "x": 145, "y": 82, "width": 60, "height": 35, "zIndex": 4,
        "style": { "fontFamily": "Vazirmatn", "fontSize": 8.5, "lineHeight": 1.6, "color": "#e7e5e4", "align": "right", "dir": "rtl" },
        "content": { "text": "📞 0750-999-8877\n📧 richard@example.com\n🌐 www.richard.com\n📍 هەولێر، کوردستان" }
      },
      "p_skills_h": {
        "id": "p_skills_h", "type": "heading", "x": 145, "y": 125, "width": 60, "height": 8, "zIndex": 4,
        "style": { "fontFamily": "Vazirmatn", "fontSize": 11, "fontWeight": 800, "color": "#f59e0b", "align": "right", "dir": "rtl" },
        "content": { "text": "توانستەکان" }
      },
      "p_skills_t": {
        "id": "p_skills_t", "type": "text", "x": 145, "y": 135, "width": 60, "height": 55, "zIndex": 4,
        "style": { "fontFamily": "Vazirmatn", "fontSize": 8.5, "lineHeight": 1.6, "color": "#e7e5e4", "align": "right", "dir": "rtl" },
        "content": { "text": "• بەڕێوەبردنی پڕۆژە\n• پلانی مارکێتینگ\n• شیکاریی بازاڕ\n• سەرکردایەتی تیم\n• نەخشەسازیی ستراتیژی" }
      },
      "p_lang_h": {
        "id": "p_lang_h", "type": "heading", "x": 145, "y": 200, "width": 60, "height": 8, "zIndex": 4,
        "style": { "fontFamily": "Vazirmatn", "fontSize": 11, "fontWeight": 800, "color": "#f59e0b", "align": "right", "dir": "rtl" },
        "content": { "text": "زمانەکان" }
      },
      "p_lang_t": {
        "id": "p_lang_t", "type": "text", "x": 145, "y": 210, "width": 60, "height": 25, "zIndex": 4,
        "style": { "fontFamily": "Vazirmatn", "fontSize": 8.5, "lineHeight": 1.6, "color": "#e7e5e4", "align": "right", "dir": "rtl" },
        "content": { "text": "کوردی (دایک)\nئینگلیزی (پیشەیی)\nعەرەبی (ڕەوان)" }
      },
      "p_profile_h": {
        "id": "p_profile_h", "type": "heading", "x": 10, "y": 42, "width": 125, "height": 8, "zIndex": 4,
        "style": { "fontFamily": "Vazirmatn", "fontSize": 12, "fontWeight": 800, "color": "#1c1917", "align": "right", "dir": "rtl" },
        "content": { "text": "دەربارەی من" }
      },
      "p_profile_t": {
        "id": "p_profile_t", "type": "text", "x": 10, "y": 51, "width": 125, "height": 25, "zIndex": 4,
        "style": { "fontFamily": "Vazirmatn", "fontSize": 9, "lineHeight": 1.5, "color": "#44403c", "align": "right", "dir": "rtl" },
        "content": { "text": "بەڕێوەبەری مارکێتینگ بە زیاتر لە ۸ ساڵ ئەزموونی لە هەڵمەتە سەرکەوتووەکانی ڕیکلام و پەرەپێدانی فرۆشتنی کۆمپانیا گەورەکان." }
      },
      "p_exp_h": {
        "id": "p_exp_h", "type": "heading", "x": 10, "y": 82, "width": 125, "height": 8, "zIndex": 4,
        "style": { "fontFamily": "Vazirmatn", "fontSize": 12, "fontWeight": 800, "color": "#1c1917", "align": "right", "dir": "rtl" },
        "content": { "text": "ئەزموونی کاری" }
      },
      "p_exp_t": {
        "id": "p_exp_t", "type": "text", "x": 10, "y": 91, "width": 125, "height": 85, "zIndex": 4,
        "style": { "fontFamily": "Vazirmatn", "fontSize": 9, "lineHeight": 1.5, "color": "#44403c", "align": "right", "dir": "rtl" },
        "content": { "text": "کۆمپانیای بازرگانی نێودەوڵەتی، هەولێر\n۲۰۱۹ – ئێستا | بەڕێوەبەری باڵای مارکێتینگ\n• ڕێکخستنی هەڵمەتە ڕیکلامییەکان بۆ زیادکردنی فرۆش بە ڕێژەی ٤۰٪.\n• سەرپەرشتیکردنی تیمی مارکێتینگی ۱۵ کەسی.\n\nکۆمپانیای نەخشەسازی دیجیتاڵی، دهۆک\n۲۰۱۵ – ۲۰۱۹ | پسپۆڕی مارکێتینگ\n• دروستکردنی ستراتیژیی میدیای کۆمەڵایەتی." }
      },
      "p_edu_h": {
        "id": "p_edu_h", "type": "heading", "x": 10, "y": 182, "width": 125, "height": 8, "zIndex": 4,
        "style": { "fontFamily": "Vazirmatn", "fontSize": 12, "fontWeight": 800, "color": "#1c1917", "align": "right", "dir": "rtl" },
        "content": { "text": "زانست و پەروەردە" }
      },
      "p_edu_t": {
        "id": "p_edu_t", "type": "text", "x": 10, "y": 191, "width": 125, "height": 30, "zIndex": 4,
        "style": { "fontFamily": "Vazirmatn", "fontSize": 9, "lineHeight": 1.5, "color": "#44403c", "align": "right", "dir": "rtl" },
        "content": { "text": "زانکۆی کوردستان - هەولێر\nدەرچوو: ۲۰۱۵ | بەکالۆریۆس لە بەڕێوەبردنی کار." }
      }
    }
  }
};

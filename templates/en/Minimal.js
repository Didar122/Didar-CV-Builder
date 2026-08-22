/* templates/en/Minimal.js
   Auto-generated from Minimal.json — edit the .json, then re-run add-template.bat */
window.DIDAR_TEMPLATES = window.DIDAR_TEMPLATES || { ku: {}, en: {} };
window.DIDAR_TEMPLATES.en["Minimal"] = {
  "id": "custom_1787351074318",
  "name": "Minimal",
  "description": "Custom Exported Template from Didar CV Builder",
  "category": "custom",
  "pageSize": "A4",
  "orientation": "portrait",
  "document": {
    "version": 1,
    "id": "Minimal",
    "metadata": {
      "title": "Minimal",
      "author": "Didar",
      "language": "en",
      "created": "2026-08-22T00:00:00.000Z",
      "updated": "2026-08-21T22:23:51.377Z"
    },
    "settings": {
      "pageSize": "A4",
      "width": 210,
      "height": 297,
      "unit": "mm",
      "orientation": "portrait",
      "defaultDirection": "ltr",
      "defaultFont": "Inter",
      "gridSize": 5,
      "snapToGrid": true,
      "snapToGuides": true,
      "showGrid": false,
      "showRulers": false
    },
    "globalStyles": {
      "colors": {
        "primary": "#374151",
        "secondary": "#111827",
        "accent": "#000000",
        "text": "#1f2937",
        "background": "#ffffff",
        "sidebar": "#f8fafc"
      },
      "fonts": [
        "Inter",
        "Arial"
      ]
    },
    "pages": [
      {
        "id": "page_1",
        "background": "#ffffff",
        "elements": [
          "c_name",
          "c_job_title",
          "line_header",
          "h_contact",
          "line_contact",
          "t_phone",
          "t_email",
          "t_address",
          "t_website",
          "h_skills",
          "line_skills",
          "t_skills_list",
          "h_languages",
          "line_languages",
          "t_languages_list",
          "h_reference",
          "line_reference",
          "t_ref_name",
          "t_ref_title",
          "t_ref_phone",
          "t_ref_email",
          "timeline_main_line",
          "icon_profile_bg",
          "icon_profile",
          "h_profile",
          "line_profile",
          "t_profile_body",
          "icon_exp_bg",
          "icon_exp",
          "h_work_experience",
          "line_work_experience",
          "dot_exp_1",
          "t_exp_1_company",
          "t_exp_1_years",
          "t_exp_1_role",
          "t_exp_1_bullets",
          "dot_exp_2",
          "t_exp_2_company",
          "t_exp_2_years",
          "t_exp_2_role",
          "t_exp_2_body",
          "dot_exp_3",
          "t_exp_3_company",
          "t_exp_3_years",
          "t_exp_3_role",
          "t_exp_3_bullets",
          "icon_edu_bg",
          "icon_edu",
          "h_education",
          "line_education",
          "dot_edu_1",
          "t_edu_1_degree",
          "t_edu_1_years",
          "t_edu_1_school",
          "dot_edu_end",
          "elem_1787350501461_8ybwl",
          "elem_1787350618175_ngukv",
          "elem_1787350642138_bvyug",
          "elem_1787350681412_e34fo",
          "elem_1787350696443_qstnw",
          "elem_1787350741408_n2s81",
          "elem_1787350734779_ds126",
          "elem_1787350795850_lbo9f",
          "elem_1787350839393_ayrwt",
          "elem_1787350866403_ol2p7",
          "elem_1787350895574_onnte",
          "elem_1787350919606_sud6q",
          "elem_1787350935683_pmzsz",
          "elem_1787350959455_i94jr"
        ]
      }
    ],
    "elementsMap": {
      "c_name": {
        "id": "c_name",
        "type": "heading",
        "x": 10,
        "y": 15,
        "width": 190,
        "height": 12,
        "zIndex": 5,
        "style": {
          "fontFamily": "Inter",
          "fontSize": 28,
          "fontWeight": 900,
          "color": "#374151",
          "align": "left",
          "dir": "ltr"
        },
        "content": {
          "text": "AHMAD SALAH",
          "text_en": "AHMAD SALAH"
        }
      },
      "c_job_title": {
        "id": "c_job_title",
        "type": "heading",
        "x": 10,
        "y": 28,
        "width": 190,
        "height": 8,
        "zIndex": 10,
        "style": {
          "fontFamily": "Inter",
          "fontSize": 14,
          "fontWeight": 500,
          "color": "#4b5563",
          "align": "left",
          "dir": "ltr"
        },
        "content": {
          "text": "MARKETING MANAGER"
        }
      },
      "line_header": {
        "id": "line_header",
        "type": "shape",
        "x": 10,
        "y": 38,
        "width": 190,
        "height": 0.5,
        "zIndex": 15,
        "style": {
          "backgroundColor": "#374151"
        }
      },
      "h_contact": {
        "id": "h_contact",
        "type": "heading",
        "x": 12,
        "y": 50,
        "width": 55,
        "height": 6,
        "zIndex": 20,
        "style": {
          "fontFamily": "Inter",
          "fontSize": 13,
          "fontWeight": 800,
          "color": "#374151",
          "dir": "ltr",
          "align": "left"
        },
        "content": {
          "text": "CONTACT"
        }
      },
      "line_contact": {
        "id": "line_contact",
        "type": "shape",
        "x": 12,
        "y": 58,
        "width": 50,
        "height": 0.5,
        "zIndex": 25,
        "style": {
          "backgroundColor": "#000000"
        }
      },
      "t_phone": {
        "id": "t_phone",
        "type": "text",
        "x": 20,
        "y": 63,
        "width": 47,
        "height": 6,
        "zIndex": 30,
        "style": {
          "fontFamily": "Inter",
          "fontSize": 8.5,
          "color": "#1f2937",
          "align": "left"
        },
        "content": {
          "text": "+124-4236-7894"
        }
      },
      "t_email": {
        "id": "t_email",
        "type": "text",
        "x": 20,
        "y": 72,
        "width": 47,
        "height": 6,
        "zIndex": 35,
        "style": {
          "fontFamily": "Inter",
          "fontSize": 8.5,
          "color": "#1f2937",
          "align": "left"
        },
        "content": {
          "text": "hello@ahmedd saaahh.com"
        }
      },
      "t_address": {
        "id": "t_address",
        "type": "text",
        "x": 20,
        "y": 81,
        "width": 47,
        "height": 6,
        "zIndex": 40,
        "style": {
          "fontFamily": "Inter",
          "fontSize": 8.5,
          "color": "#1f2937",
          "align": "left"
        },
        "content": {
          "text": "123fdfgdg., Any City"
        }
      },
      "t_website": {
        "id": "t_website",
        "type": "text",
        "x": 20,
        "y": 90,
        "width": 40.3,
        "height": 6.3,
        "zIndex": 45,
        "style": {
          "fontFamily": "Inter",
          "fontSize": 8.5,
          "color": "#1f2937",
          "lineHeight": 1.2,
          "align": "left"
        },
        "content": {
          "text": "www.ahmed.saLah.com",
          "text_en": "www.ahmed.saLah.com"
        },
        "x_en": 20,
        "y_en": 90,
        "width_en": 40.3,
        "height_en": 6.3
      },
      "h_skills": {
        "id": "h_skills",
        "type": "heading",
        "x": 12,
        "y": 106,
        "width": 55,
        "height": 6,
        "zIndex": 50,
        "style": {
          "fontFamily": "Inter",
          "fontSize": 13,
          "fontWeight": 800,
          "color": "#374151",
          "dir": "ltr",
          "align": "left"
        },
        "content": {
          "text": "SKILLS"
        }
      },
      "line_skills": {
        "id": "line_skills",
        "type": "shape",
        "x": 12,
        "y": 114,
        "width": 50,
        "height": 0.5,
        "zIndex": 55,
        "style": {
          "backgroundColor": "#000000"
        }
      },
      "t_skills_list": {
        "id": "t_skills_list",
        "type": "text",
        "x": 12,
        "y": 118,
        "width": 55,
        "height": 45,
        "zIndex": 60,
        "style": {
          "fontFamily": "Inter",
          "fontSize": 8.5,
          "color": "#1f2937",
          "lineHeight": 1.6,
          "align": "left",
          "dir": "ltr"
        },
        "content": {
          "text": "•  Strategic Planning\n•  Problem Solving\n•  Crisis Management\n•  Creative Thinking\n•  Data Analysis\n•  Brand Development\n•  Negotiation\n•  Customer Orientation\n•  Adaptability to Change"
        }
      },
      "h_languages": {
        "id": "h_languages",
        "type": "heading",
        "x": 12,
        "y": 172,
        "width": 55,
        "height": 6,
        "zIndex": 65,
        "style": {
          "fontFamily": "Inter",
          "fontSize": 13,
          "fontWeight": 800,
          "color": "#374151",
          "dir": "ltr",
          "align": "left"
        },
        "content": {
          "text": "LANGUAGES"
        }
      },
      "line_languages": {
        "id": "line_languages",
        "type": "shape",
        "x": 12,
        "y": 180,
        "width": 50,
        "height": 0.5,
        "zIndex": 70,
        "style": {
          "backgroundColor": "#000000"
        }
      },
      "t_languages_list": {
        "id": "t_languages_list",
        "type": "text",
        "x": 12,
        "y": 184,
        "width": 55,
        "height": 10,
        "zIndex": 75,
        "style": {
          "fontFamily": "Inter",
          "fontSize": 8.5,
          "color": "#1f2937",
          "dir": "ltr",
          "align": "left"
        },
        "content": {
          "text": "•  English (Fluent)"
        }
      },
      "h_reference": {
        "id": "h_reference",
        "type": "heading",
        "x": 12,
        "y": 210,
        "width": 55,
        "height": 6,
        "zIndex": 80,
        "style": {
          "fontFamily": "Inter",
          "fontSize": 13,
          "fontWeight": 800,
          "color": "#374151",
          "dir": "ltr",
          "align": "left"
        },
        "content": {
          "text": "REFERENCE"
        }
      },
      "line_reference": {
        "id": "line_reference",
        "type": "shape",
        "x": 12,
        "y": 218,
        "width": 50,
        "height": 0.5,
        "zIndex": 85,
        "style": {
          "backgroundColor": "#000000"
        }
      },
      "t_ref_name": {
        "id": "t_ref_name",
        "type": "heading",
        "x": 12,
        "y": 222,
        "width": 55,
        "height": 5,
        "zIndex": 90,
        "style": {
          "fontFamily": "Inter",
          "fontSize": 9.5,
          "fontWeight": 700,
          "color": "#1f2937",
          "dir": "ltr",
          "align": "left"
        },
        "content": {
          "text": "Estelle Darcy"
        }
      },
      "t_ref_title": {
        "id": "t_ref_title",
        "type": "text",
        "x": 12,
        "y": 228,
        "width": 55,
        "height": 5,
        "zIndex": 95,
        "style": {
          "fontFamily": "Inter",
          "fontSize": 8.5,
          "color": "#4b5563",
          "dir": "ltr",
          "align": "left"
        },
        "content": {
          "text": "Wardiere Inc. / CTO"
        }
      },
      "t_ref_phone": {
        "id": "t_ref_phone",
        "type": "text",
        "x": 12,
        "y": 234,
        "width": 55,
        "height": 5,
        "zIndex": 100,
        "style": {
          "fontFamily": "Inter",
          "fontSize": 8.5,
          "color": "#1f2937",
          "dir": "ltr",
          "align": "left"
        },
        "content": {
          "text": "Phone: +124-4236-7894"
        }
      },
      "t_ref_email": {
        "id": "t_ref_email",
        "type": "text",
        "x": 12,
        "y": 239,
        "width": 55,
        "height": 5,
        "zIndex": 105,
        "style": {
          "fontFamily": "Inter",
          "fontSize": 8.5,
          "color": "#1f2937",
          "dir": "ltr",
          "align": "left"
        },
        "content": {
          "text": "Email : hello@ahmedd saaahh.com"
        }
      },
      "timeline_main_line": {
        "id": "timeline_main_line",
        "type": "shape",
        "x": 76.5,
        "y": 55,
        "width": 0.4,
        "height": 196.8,
        "zIndex": 110,
        "style": {
          "backgroundColor": "#000000"
        },
        "x_en": 76.5,
        "y_en": 55,
        "width_en": 0.4,
        "height_en": 196.8
      },
      "icon_profile_bg": {
        "id": "icon_profile_bg",
        "type": "shape",
        "x": 73.2,
        "y": 53,
        "width": 7,
        "height": 7,
        "zIndex": 115,
        "style": {
          "backgroundColor": "#000000",
          "borderRadius": 50
        }
      },
      "h_profile": {
        "id": "h_profile",
        "type": "heading",
        "x": 86,
        "y": 50,
        "width": 110,
        "height": 6,
        "zIndex": 125,
        "style": {
          "fontFamily": "Inter",
          "fontSize": 13,
          "fontWeight": 800,
          "color": "#374151",
          "dir": "ltr",
          "align": "left"
        },
        "content": {
          "text": "PROFILE"
        }
      },
      "line_profile": {
        "id": "line_profile",
        "type": "shape",
        "x": 86,
        "y": 58,
        "width": 114,
        "height": 0.5,
        "zIndex": 130,
        "style": {
          "backgroundColor": "#000000"
        }
      },
      "t_profile_body": {
        "id": "t_profile_body",
        "type": "text",
        "x": 86,
        "y": 62,
        "width": 114,
        "height": 22,
        "zIndex": 135,
        "style": {
          "fontFamily": "Inter",
          "fontSize": 8.5,
          "color": "#1f2937",
          "lineHeight": 1.4,
          "dir": "ltr",
          "align": "left"
        },
        "content": {
          "text": "\"Neimo ensiont est atem Aham ipsum, finifam imbo sido. Intum lumina parco regia Aham extra mola idis. Commodo Aham antepor yumo finiam carius, domus serim lacur Aham. Mauris solitudo Aham in albaidis, ceras vita Aham elit exidio leo, adipisci sector elit.\""
        }
      },
      "icon_exp_bg": {
        "id": "icon_exp_bg",
        "type": "shape",
        "x": 73.2,
        "y": 92,
        "width": 7,
        "height": 7,
        "zIndex": 140,
        "style": {
          "backgroundColor": "#000000",
          "borderRadius": 50
        }
      },
      "h_work_experience": {
        "id": "h_work_experience",
        "type": "heading",
        "x": 86,
        "y": 89,
        "width": 110,
        "height": 6,
        "zIndex": 150,
        "style": {
          "fontFamily": "Inter",
          "fontSize": 13,
          "fontWeight": 800,
          "color": "#374151",
          "dir": "ltr",
          "align": "left"
        },
        "content": {
          "text": "WORK EXPERIENCE"
        }
      },
      "line_work_experience": {
        "id": "line_work_experience",
        "type": "shape",
        "x": 86,
        "y": 97,
        "width": 114,
        "height": 0.5,
        "zIndex": 155,
        "style": {
          "backgroundColor": "#000000"
        }
      },
      "dot_exp_1": {
        "id": "dot_exp_1",
        "type": "shape",
        "x": 75.7,
        "y": 101,
        "width": 2,
        "height": 2,
        "zIndex": 160,
        "style": {
          "backgroundColor": "#ffffff",
          "border": "1px solid #000000",
          "borderRadius": 50
        }
      },
      "t_exp_1_company": {
        "id": "t_exp_1_company",
        "type": "heading",
        "x": 86,
        "y": 100,
        "width": 70,
        "height": 5,
        "zIndex": 165,
        "style": {
          "fontFamily": "Inter",
          "fontSize": 9.5,
          "fontWeight": 700,
          "color": "#1f2937",
          "dir": "ltr",
          "align": "left"
        },
        "content": {
          "text": "Borcelle Studio"
        }
      },
      "t_exp_1_years": {
        "id": "t_exp_1_years",
        "type": "text",
        "x": 160,
        "y": 100,
        "width": 40,
        "height": 5,
        "zIndex": 170,
        "style": {
          "fontFamily": "Inter",
          "fontSize": 8.5,
          "color": "#4b5563",
          "align": "right"
        },
        "content": {
          "text": "2030 - PRESENT"
        }
      },
      "t_exp_1_role": {
        "id": "t_exp_1_role",
        "type": "text",
        "x": 86,
        "y": 105,
        "width": 114,
        "height": 5,
        "zIndex": 175,
        "style": {
          "fontFamily": "Inter",
          "fontSize": 8.5,
          "color": "#4b5563",
          "dir": "ltr",
          "align": "left"
        },
        "content": {
          "text": "Marketing Manager & Specialist"
        }
      },
      "t_exp_1_bullets": {
        "id": "t_exp_1_bullets",
        "type": "text",
        "x": 88,
        "y": 112,
        "width": 112,
        "height": 24,
        "zIndex": 180,
        "style": {
          "fontFamily": "Inter",
          "fontSize": 8,
          "color": "#1f2937",
          "lineHeight": 1.4,
          "dir": "ltr",
          "align": "left"
        },
        "content": {
          "text": "•  Formulate and implement detailed marketing strategies and initiatives that support the company's mission and objectives.\n•  Guide, inspire, and oversee a dynamic marketing team, promoting a collaborative and performance-oriented culture.\n•  Ensure uniformity of the brand across all marketing platforms and materials."
        }
      },
      "dot_exp_2": {
        "id": "dot_exp_2",
        "type": "shape",
        "x": 75.7,
        "y": 140,
        "width": 2,
        "height": 2,
        "zIndex": 185,
        "style": {
          "backgroundColor": "#ffffff",
          "border": "1px solid #000000",
          "borderRadius": 50
        }
      },
      "t_exp_2_company": {
        "id": "t_exp_2_company",
        "type": "heading",
        "x": 86,
        "y": 139,
        "width": 70,
        "height": 5,
        "zIndex": 190,
        "style": {
          "fontFamily": "Inter",
          "fontSize": 9.5,
          "fontWeight": 700,
          "color": "#1f2937",
          "dir": "ltr",
          "align": "left"
        },
        "content": {
          "text": "Fauget Studio"
        }
      },
      "t_exp_2_years": {
        "id": "t_exp_2_years",
        "type": "text",
        "x": 160,
        "y": 139,
        "width": 40,
        "height": 5,
        "zIndex": 195,
        "style": {
          "fontFamily": "Inter",
          "fontSize": 8.5,
          "color": "#4b5563",
          "align": "right"
        },
        "content": {
          "text": "2025 - 2029"
        }
      },
      "t_exp_2_role": {
        "id": "t_exp_2_role",
        "type": "text",
        "x": 86,
        "y": 144,
        "width": 114,
        "height": 5,
        "zIndex": 200,
        "style": {
          "fontFamily": "Inter",
          "fontSize": 8.5,
          "color": "#4b5563",
          "dir": "ltr",
          "align": "left"
        },
        "content": {
          "text": "Marketing Manager & Specialist"
        }
      },
      "t_exp_2_body": {
        "id": "t_exp_2_body",
        "type": "text",
        "x": 88,
        "y": 151,
        "width": 112,
        "height": 20,
        "zIndex": 205,
        "style": {
          "fontFamily": "Inter",
          "fontSize": 8,
          "color": "#1f2937",
          "lineHeight": 1.4,
          "dir": "ltr",
          "align": "left"
        },
        "content": {
          "text": "•  \"Neimo ensiont est atem Aham ipsum, finifam imbo sido. Intum lumina parco regia Aham extra mola idis. Commodo Aham antepor yumo finiam carius, domus serim lacur Aham. Mauris solitudo Aham in albaidis, ceras vita Aham elit exidio leo, adipisci sector elit.\""
        }
      },
      "dot_exp_3": {
        "id": "dot_exp_3",
        "type": "shape",
        "x": 75.7,
        "y": 175,
        "width": 2,
        "height": 2,
        "zIndex": 210,
        "style": {
          "backgroundColor": "#ffffff",
          "border": "1px solid #000000",
          "borderRadius": 50
        }
      },
      "t_exp_3_company": {
        "id": "t_exp_3_company",
        "type": "heading",
        "x": 86,
        "y": 174,
        "width": 70,
        "height": 5,
        "zIndex": 215,
        "style": {
          "fontFamily": "Inter",
          "fontSize": 9.5,
          "fontWeight": 700,
          "color": "#1f2937",
          "dir": "ltr",
          "align": "left"
        },
        "content": {
          "text": "Studio Shodwe"
        }
      },
      "t_exp_3_years": {
        "id": "t_exp_3_years",
        "type": "text",
        "x": 160,
        "y": 174,
        "width": 40,
        "height": 5,
        "zIndex": 220,
        "style": {
          "fontFamily": "Inter",
          "fontSize": 8.5,
          "color": "#4b5563",
          "align": "right"
        },
        "content": {
          "text": "2024 - 2025"
        }
      },
      "t_exp_3_role": {
        "id": "t_exp_3_role",
        "type": "text",
        "x": 86,
        "y": 179,
        "width": 114,
        "height": 5,
        "zIndex": 225,
        "style": {
          "fontFamily": "Inter",
          "fontSize": 8.5,
          "color": "#4b5563",
          "dir": "ltr",
          "align": "left"
        },
        "content": {
          "text": "Marketing Manager & Specialist"
        }
      },
      "t_exp_3_bullets": {
        "id": "t_exp_3_bullets",
        "type": "text",
        "x": 88,
        "y": 186,
        "width": 112,
        "height": 22,
        "zIndex": 230,
        "style": {
          "fontFamily": "Inter",
          "fontSize": 8,
          "color": "#1f2937",
          "lineHeight": 1.4,
          "dir": "ltr",
          "align": "left"
        },
        "content": {
          "text": "•  Formulate and implement detailed marketing strategies and initiatives that support the company's mission and objectives. Guide, inspire, and oversee a dynamic marketing team, promoting a collaborative and performance-oriented culture. Ensure uniformity of the brand across all marketing platforms and materials."
        }
      },
      "icon_edu_bg": {
        "id": "icon_edu_bg",
        "type": "shape",
        "x": 73.2,
        "y": 213,
        "width": 7,
        "height": 7,
        "zIndex": 235,
        "style": {
          "backgroundColor": "#000000",
          "borderRadius": 50
        }
      },
      "h_education": {
        "id": "h_education",
        "type": "heading",
        "x": 86,
        "y": 210,
        "width": 110,
        "height": 6,
        "zIndex": 245,
        "style": {
          "fontFamily": "Inter",
          "fontSize": 13,
          "fontWeight": 800,
          "color": "#374151",
          "dir": "ltr",
          "align": "left"
        },
        "content": {
          "text": "EDUCATION"
        }
      },
      "line_education": {
        "id": "line_education",
        "type": "shape",
        "x": 86,
        "y": 218,
        "width": 114,
        "height": 0.5,
        "zIndex": 250,
        "style": {
          "backgroundColor": "#000000"
        }
      },
      "dot_edu_1": {
        "id": "dot_edu_1",
        "type": "shape",
        "x": 75.7,
        "y": 227,
        "width": 2,
        "height": 2,
        "zIndex": 255,
        "style": {
          "backgroundColor": "#ffffff",
          "border": "1px solid #000000",
          "borderRadius": 50
        }
      },
      "t_edu_1_degree": {
        "id": "t_edu_1_degree",
        "type": "heading",
        "x": 86,
        "y": 225,
        "width": 75,
        "height": 5,
        "zIndex": 260,
        "style": {
          "fontFamily": "Inter",
          "fontSize": 9.5,
          "fontWeight": 700,
          "color": "#1f2937",
          "dir": "ltr",
          "align": "left"
        },
        "content": {
          "text": "Master of Business Management"
        }
      },
      "t_edu_1_years": {
        "id": "t_edu_1_years",
        "type": "text",
        "x": 160,
        "y": 225,
        "width": 40,
        "height": 5,
        "zIndex": 265,
        "style": {
          "fontFamily": "Inter",
          "fontSize": 8.5,
          "color": "#4b5563",
          "align": "right"
        },
        "content": {
          "text": "2029 - 2031"
        }
      },
      "t_edu_1_school": {
        "id": "t_edu_1_school",
        "type": "text",
        "x": 86,
        "y": 230,
        "width": 114,
        "height": 5,
        "zIndex": 270,
        "style": {
          "fontFamily": "Inter",
          "fontSize": 8.5,
          "color": "#4b5563",
          "dir": "ltr",
          "align": "left"
        },
        "content": {
          "text": "School of business | Wardiere University"
        }
      },
      "dot_edu_end": {
        "id": "dot_edu_end",
        "type": "shape",
        "x": 75.7,
        "y": 250,
        "width": 2,
        "height": 2,
        "zIndex": 275,
        "style": {
          "backgroundColor": "#ffffff",
          "border": "1px solid #000000",
          "borderRadius": 50
        }
      },
      "elem_1787350501461_8ybwl": {
        "id": "elem_1787350501461_8ybwl",
        "type": "shape",
        "x": 75.7,
        "y": 101.1,
        "width": 2,
        "height": 2,
        "rotation": 0,
        "zIndex": 280,
        "locked": false,
        "hidden": false,
        "opacity": 1,
        "parentId": null,
        "modifierPoint": {
          "x": 15,
          "y": 20
        },
        "style": {
          "shapeType": "circle",
          "backgroundColor": "#000000",
          "borderWidth": 0,
          "borderColor": "#1d4ed8",
          "borderStyle": "solid",
          "borderRadius": 0,
          "fillType": "solid",
          "gradientColorStart": "#000000"
        },
        "content": {}
      },
      "elem_1787350618175_ngukv": {
        "id": "elem_1787350618175_ngukv",
        "type": "shape",
        "x": 75.8,
        "y": 140,
        "width": 2,
        "height": 2,
        "rotation": 0,
        "zIndex": 285,
        "locked": false,
        "hidden": false,
        "opacity": 1,
        "parentId": null,
        "modifierPoint": {
          "x": 15,
          "y": 20
        },
        "style": {
          "shapeType": "circle",
          "backgroundColor": "#000000",
          "borderWidth": 0,
          "borderColor": "#1d4ed8",
          "borderStyle": "solid",
          "borderRadius": 0,
          "fillType": "solid",
          "gradientColorStart": "#000000"
        },
        "content": {}
      },
      "elem_1787350642138_bvyug": {
        "id": "elem_1787350642138_bvyug",
        "type": "shape",
        "x": 75.7,
        "y": 175.1,
        "width": 2,
        "height": 2,
        "rotation": 0,
        "zIndex": 290,
        "locked": false,
        "hidden": false,
        "opacity": 1,
        "parentId": null,
        "modifierPoint": {
          "x": 15,
          "y": 20
        },
        "style": {
          "shapeType": "circle",
          "backgroundColor": "#000000",
          "borderWidth": 0,
          "borderColor": "#1d4ed8",
          "borderStyle": "solid",
          "borderRadius": 0,
          "fillType": "solid",
          "gradientColorStart": "#000000"
        },
        "content": {}
      },
      "elem_1787350681412_e34fo": {
        "id": "elem_1787350681412_e34fo",
        "type": "shape",
        "x": 75.7,
        "y": 226.8,
        "width": 2,
        "height": 2,
        "rotation": 0,
        "zIndex": 295,
        "locked": false,
        "hidden": false,
        "opacity": 1,
        "parentId": null,
        "modifierPoint": {
          "x": 15,
          "y": 20
        },
        "style": {
          "shapeType": "circle",
          "backgroundColor": "#000000",
          "borderWidth": 0,
          "borderColor": "#1d4ed8",
          "borderStyle": "solid",
          "borderRadius": 0,
          "fillType": "solid",
          "gradientColorStart": "#000000"
        },
        "content": {}
      },
      "elem_1787350696443_qstnw": {
        "id": "elem_1787350696443_qstnw",
        "type": "shape",
        "x": 75.7,
        "y": 249.9,
        "width": 2,
        "height": 2,
        "rotation": 0,
        "zIndex": 300,
        "locked": false,
        "hidden": false,
        "opacity": 1,
        "parentId": null,
        "modifierPoint": {
          "x": 15,
          "y": 20
        },
        "style": {
          "shapeType": "circle",
          "backgroundColor": "#000000",
          "borderWidth": 0,
          "borderColor": "#1d4ed8",
          "borderStyle": "solid",
          "borderRadius": 0,
          "fillType": "solid",
          "gradientColorStart": "#000000"
        },
        "content": {}
      },
      "elem_1787350734779_ds126": {
        "id": "elem_1787350734779_ds126",
        "type": "shape",
        "x": 75.8,
        "y": 70.6,
        "width": 2,
        "height": 2,
        "rotation": 0,
        "zIndex": 310,
        "locked": false,
        "hidden": false,
        "opacity": 1,
        "parentId": null,
        "modifierPoint": {
          "x": 15,
          "y": 20
        },
        "style": {
          "shapeType": "circle",
          "backgroundColor": "#000000",
          "borderWidth": 0,
          "borderColor": "#1d4ed8",
          "borderStyle": "solid",
          "borderRadius": 0,
          "fillType": "solid",
          "gradientColorStart": "#000000"
        },
        "content": {}
      },
      "elem_1787350741408_n2s81": {
        "id": "elem_1787350741408_n2s81",
        "type": "shape",
        "x": 75.7,
        "y": 70.7,
        "width": 2,
        "height": 2,
        "rotation": 0,
        "zIndex": 305,
        "locked": false,
        "hidden": false,
        "opacity": 1,
        "parentId": null,
        "modifierPoint": {
          "x": 50,
          "y": 50
        },
        "style": {
          "shapeType": "rectangle",
          "backgroundColor": "#ffffff",
          "borderWidth": 0,
          "borderColor": "#1d4ed8",
          "borderStyle": "solid",
          "borderRadius": 50,
          "fillType": "solid",
          "border": "1px solid #000000"
        },
        "content": {}
      },
      "elem_1787350795850_lbo9f": {
        "id": "elem_1787350795850_lbo9f",
        "type": "icon",
        "x": 73.8,
        "y": 53.5,
        "width": 6,
        "height": 6,
        "rotation": 0,
        "zIndex": 315,
        "locked": false,
        "hidden": false,
        "opacity": 1,
        "parentId": null,
        "modifierPoint": {
          "x": 50,
          "y": 50
        },
        "style": {
          "color": "#ffffff"
        },
        "content": {
          "iconName": "user"
        }
      },
      "elem_1787350839393_ayrwt": {
        "id": "elem_1787350839393_ayrwt",
        "type": "icon",
        "x": 73.7,
        "y": 92.6,
        "width": 6,
        "height": 6,
        "rotation": 0,
        "zIndex": 320,
        "locked": false,
        "hidden": false,
        "opacity": 1,
        "parentId": null,
        "modifierPoint": {
          "x": 50,
          "y": 50
        },
        "style": {
          "color": "#ffffff"
        },
        "content": {
          "iconName": "briefcase"
        }
      },
      "elem_1787350866403_ol2p7": {
        "id": "elem_1787350866403_ol2p7",
        "type": "icon",
        "x": 73.8,
        "y": 213.5,
        "width": 6,
        "height": 6,
        "rotation": 0,
        "zIndex": 325,
        "locked": false,
        "hidden": false,
        "opacity": 1,
        "parentId": null,
        "modifierPoint": {
          "x": 50,
          "y": 50
        },
        "style": {
          "color": "#ffffff"
        },
        "content": {
          "iconName": "graduation-cap"
        }
      },
      "elem_1787350895574_onnte": {
        "id": "elem_1787350895574_onnte",
        "type": "icon",
        "x": 12,
        "y": 62,
        "width": 6,
        "height": 6,
        "rotation": 0,
        "zIndex": 330,
        "locked": false,
        "hidden": false,
        "opacity": 1,
        "parentId": null,
        "modifierPoint": {
          "x": 50,
          "y": 50
        },
        "style": {
          "color": "#000000"
        },
        "content": {
          "iconName": "phone"
        }
      },
      "elem_1787350919606_sud6q": {
        "id": "elem_1787350919606_sud6q",
        "type": "icon",
        "x": 12,
        "y": 70.6,
        "width": 6,
        "height": 6,
        "rotation": 0,
        "zIndex": 335,
        "locked": false,
        "hidden": false,
        "opacity": 1,
        "parentId": null,
        "modifierPoint": {
          "x": 50,
          "y": 50
        },
        "style": {
          "color": "#000000"
        },
        "content": {
          "iconName": "mail"
        }
      },
      "elem_1787350935683_pmzsz": {
        "id": "elem_1787350935683_pmzsz",
        "type": "icon",
        "x": 12,
        "y": 79,
        "width": 6,
        "height": 6,
        "rotation": 0,
        "zIndex": 340,
        "locked": false,
        "hidden": false,
        "opacity": 1,
        "parentId": null,
        "modifierPoint": {
          "x": 50,
          "y": 50
        },
        "style": {
          "color": "#000000"
        },
        "content": {
          "iconName": "map-pin"
        }
      },
      "elem_1787350959455_i94jr": {
        "id": "elem_1787350959455_i94jr",
        "type": "icon",
        "x": 12,
        "y": 88,
        "width": 6,
        "height": 6,
        "rotation": 0,
        "zIndex": 345,
        "locked": false,
        "hidden": false,
        "opacity": 1,
        "parentId": null,
        "modifierPoint": {
          "x": 50,
          "y": 50
        },
        "style": {
          "color": "#000000"
        },
        "content": {
          "iconName": "globe"
        }
      }
    }
  }
};

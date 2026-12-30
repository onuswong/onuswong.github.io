import { AppMode, Language, LocalizedText, PortfolioData, ZoneConfig, ZoneId } from '../types/portfolio';

export const portfolioData: PortfolioData = {
  profile: {
    name: {
      en: 'Onus Wong',
      'zh-HK': 'Onus Wong',
    },
    title: {
      en: 'Applied AI & Python Developer',
      'zh-HK': '應用人工智能及 Python 開發工程師',
    },
    tagline: {
      en: 'Bridging enterprise automation, computer vision, and self-hosted AI pipelines.',
      'zh-HK': '連結企業自動化、電腦視覺與自託管 AI 流程。',
    },
    locationAvailability: {
      en: 'Hong Kong · Immediately Available (Full-time / Hybrid)',
      'zh-HK': '香港 · 即時到職（全職 / 混合辦公）',
    },
    emailParts: {
      local: 'onuswph97',
      domain: 'gmail.com',
    },
    githubUrl: 'https://github.com/onuswong',
    githubLabel: 'github.com/onuswong',
    linkedinUrl: 'https://www.linkedin.com/in/onuswong',
    linkedinLabel: 'linkedin.com/in/onuswong',
  },

  overviewCamera: {
    position: [0, 16.4, 29.8],
    target: [0, 1.5, 0.8],
  },

  zones: [
    {
      id: 'about',
      target: [0, 0, 7.6],
      cameraPosition: [0, 4.5, 16.1],
      badgeOffset: [0, 3.85, 0],
      ferryAnchor: [4.5, -0.25, 11.2],
      afterWorkActive: true,
      workLabel: {
        en: 'About & Contact',
        'zh-HK': '關於與聯絡',
      },
      afterWorkLabel: {
        en: 'Off Duty',
        'zh-HK': '下班時光',
      },
      workSubtitle: {
        en: 'Waterfront Pier & Clock Tower',
        'zh-HK': '海濱碼頭與鐘樓',
      },
      afterWorkSubtitle: {
        en: 'Harbour Promenade',
        'zh-HK': '維港傍晚',
      },
      placeholderNote: {
        en: 'Phase 1 footprint — Pier, Clock Tower & Ferry',
        'zh-HK': '第一階段預留座標 — 碼頭、鐘樓與渡輪',
      },
    },
    {
      id: 'timeline',
      target: [-6.2, 0.15, 3.8],
      cameraPosition: [-12.2, 5.0, 10.8],
      badgeOffset: [0, 2.25, 0],
      afterWorkActive: false,
      workLabel: {
        en: 'Timeline',
        'zh-HK': '經歷與學歷',
      },
      afterWorkLabel: {
        en: 'Timeline',
        'zh-HK': '經歷與學歷',
      },
      workSubtitle: {
        en: 'Coastal Tramway',
        'zh-HK': '海岸電車線',
      },
      afterWorkSubtitle: {
        en: 'Coastal Tramway',
        'zh-HK': '海岸電車線',
      },
      placeholderNote: {
        en: 'Phase 1 footprint — Coastal Double-Decker Tram & Rail',
        'zh-HK': '第一階段預留座標 — 雙層電車與彎軌',
      },
    },
    {
      id: 'projects',
      target: [6.8, 0, 2.2],
      cameraTarget: [6.8, 2.6, 2.2],
      cameraPosition: [16.8, 8.8, 12.8],
      badgeOffset: [0, 6.75, 0],
      afterWorkActive: false,
      workLabel: {
        en: 'Projects',
        'zh-HK': '精選項目',
      },
      afterWorkLabel: {
        en: 'Projects',
        'zh-HK': '精選項目',
      },
      workSubtitle: {
        en: 'Modern Financial Skyline',
        'zh-HK': '現代商廈天際線',
      },
      afterWorkSubtitle: {
        en: 'Modern Financial Skyline',
        'zh-HK': '現代商廈天際線',
      },
      placeholderNote: {
        en: 'Phase 1 footprint — Prism Tower, Stepped Tower & Observation Wheel',
        'zh-HK': '第一階段預留座標 — 現代商廈與觀景輪',
      },
    },
    {
      id: 'skills',
      target: [-5.8, 1.0, -3.2],
      cameraPosition: [-13.0, 5.5, 3.5],
      badgeOffset: [0, 3.65, 0],
      afterWorkActive: true,
      workLabel: {
        en: 'Skills',
        'zh-HK': '技術專長',
      },
      afterWorkLabel: {
        en: 'Life & Stillness',
        'zh-HK': '生活與心境',
      },
      workSubtitle: {
        en: 'Heritage Corner Tenement',
        'zh-HK': '轉角騎樓建築',
      },
      afterWorkSubtitle: {
        en: 'Terrace & Everyday Rituals',
        'zh-HK': '露台與日常',
      },
      placeholderNote: {
        en: 'Phase 1 footprint — Heritage Corner Tenement & Terrace',
        'zh-HK': '第一階段預留座標 — 轉角騎樓與露台',
      },
    },
    {
      id: 'certs',
      target: [1.2, 4.5, -6.5],
      cameraPosition: [6.5, 9.5, 2.0],
      badgeOffset: [0, 2.7, 0],
      afterWorkActive: true,
      workLabel: {
        en: 'Certs & Labs',
        'zh-HK': '認證與研究',
      },
      afterWorkLabel: {
        en: 'Tanzania Photo Booth',
        'zh-HK': '坦桑尼亞相片亭',
      },
      workSubtitle: {
        en: 'Hilltop Observatory',
        'zh-HK': '山頂觀景台',
      },
      afterWorkSubtitle: {
        en: '3-Frame Visual Archive',
        'zh-HK': '三格光影紀錄',
      },
      placeholderNote: {
        en: 'Phase 1 footprint — Mountain Peak & Bowl-Roof Observatory',
        'zh-HK': '第一階段預留座標 — 山頂與碗形屋頂觀景台',
      },
    },
  ],

  work: {
    about: {
      bio: {
        en: 'Python and Applied AI Developer with an MSc in Information Technology (Visual Computing, PolyU) and 4+ years of hands-on enterprise delivery across Hong Kong, Taiwan, Mainland China, and Japan. I specialize in turning operational bottlenecks into deployed systems—spanning Python RPA for legacy Oracle ERP, edge IoT automation, YOLO/OCR computer vision pipelines, and self-hosted RAG applications. Currently open to full-time AI Application Developer and Python Software Engineer opportunities.',
        'zh-HK':
          '具備香港理工大學（PolyU）資訊科技理學碩士（視覺計算方向）學歷及逾 4 年跨區企業交付經驗（涵蓋香港、台灣、中國內地及日本）的 Python 及應用人工智能開發工程師。擅長將營運樽頸轉化為穩定上線的系統，涵蓋舊版 Oracle ERP 的 Python RPA 自動化、邊緣物聯網（Edge IoT）、YOLO/OCR 電腦視覺管線，以及自託管 RAG 應用。現正積極尋找全職 AI 應用開發及 Python 軟件工程師機會。',
      },
      kpis: [
        {
          value: { en: '4+ Yrs', 'zh-HK': '4+ 年' },
          label: {
            en: 'Enterprise & Applied AI Delivery',
            'zh-HK': '企業系統與應用 AI 交付經驗',
          },
        },
        {
          value: { en: '80+ hrs/mo', 'zh-HK': '每月 80+ 小時' },
          label: {
            en: 'Manual Work Reclaimed via Python RPA',
            'zh-HK': '透過 Python RPA 節省人手工時',
          },
        },
        {
          value: { en: '4 Regions', 'zh-HK': '4 個地區' },
          label: {
            en: 'Greater China Scope (HK, TW, CN, JP)',
            'zh-HK': '大中華及區域項目（港、台、中、日）',
          },
        },
      ],
    },

    timeline: {
      experience: [
        {
          id: 'omron',
          role: {
            en: 'Application Programmer (Enterprise Automation & Regional IT)',
            'zh-HK': '應用程式員（企業自動化及區域資訊科技）',
          },
          organization: {
            en: 'Omron Hong Kong Limited',
            'zh-HK': 'Omron Hong Kong Limited',
          },
          period: {
            en: 'June 2022 – August 2026',
            'zh-HK': '2022 年 6 月 – 2026 年 8 月',
          },
          bullets: [
            {
              en: 'Architected Python and Selenium RPA pipelines integrated with Oracle ERP across four regional business units (HK, TW, CN, JP), automating 500+ monthly finance and supply-chain transactions and reclaiming 80+ manual man-hours per month.',
              'zh-HK':
                '設計並落地與 Oracle ERP 整合的 Python 及 Selenium RPA 自動化管線，服務四個區域業務單位（港、台、中、日），每月自動處理逾 500 宗財務與供應鏈交易，每月節省超過 80 小時人手工時。',
            },
            {
              en: 'Engineered an on-premise "AI Receptionist" and automated visitor escort system integrating facial recognition, RFID/IR sensors, Arduino controllers, and an MQTT broker to support lean HR operations.',
              'zh-HK':
                '開發本地部署的「AI 接待員」及自動訪客引導系統，整合人臉識別、RFID/紅外線感測器、Arduino 控制器與 MQTT 代理伺服器，協助精簡人事及前台營運。',
            },
            {
              en: 'Executed office network relocation, server virtualization upgrades, and fixed-price vendor contract negotiations to maintain infrastructure continuity through major organizational restructuring.',
              'zh-HK':
                '統籌辦公室網絡搬遷、伺服器虛擬化升級及固定價格供應商合約談判，在重大組織重組期間確保基建服務穩定延續。',
            },
            {
              en: 'Authored the Greater China IT transition roadmap and operational documentation for the incoming General Manager, transferring Tier-1 workflows to 10 Tier-2 engineers with 100% service continuity.',
              'zh-HK':
                '為新任總經理撰寫大中華區 IT 過渡路線圖及標準營運文件，順利將一線工作流程移交予 10 名二線工程師，達成 100% 服務無縫銜接。',
            },
          ],
        },
        {
          id: 'naton',
          role: {
            en: 'Co-founder & Technical Lead (HKSTP Ideation Venture)',
            'zh-HK': '聯合創辦人及技術負責人（HKSTP Ideation 創科項目）',
          },
          organization: {
            en: 'Naton Lab Limited',
            'zh-HK': 'Naton Lab Limited',
          },
          period: {
            en: 'September 2023 – July 2025',
            'zh-HK': '2023 年 9 月 – 2025 年 7 月',
          },
          badge: {
            en: 'Concurrent Venture',
            'zh-HK': '同期創業項目',
          },
          bullets: [
            {
              en: 'Secured competitive admission into the HKSTP Ideation Programme with seed funding to validate and commercialize B2B computer vision products alongside full-time work and MSc studies.',
              'zh-HK':
                '在全職工作及修讀碩士學位期間，成功入選香港科技園（HKSTP）Ideation 計劃並獲種子資助，驗證及商業化 B2B 電腦視覺產品。',
            },
            {
              en: 'Developed an automated architectural blueprint and invoice parsing engine using YOLO and multi-language Tesseract OCR, converting complex CAD drawings into structured signage schedules for commercial design clients.',
              'zh-HK':
                '採用 YOLO 與多語言 Tesseract OCR 開發建築藍圖及發票自動解析引擎，將複雜 CAD 圖則轉化為結構化指示牌清單，服務商業設計客戶。',
            },
            {
              en: 'Partnered with PolyU medical researchers to productize a hand-hygiene compliance computer vision model, building Python inference pipelines converting desktop TensorFlow outputs into lightweight JSON payloads for real-time iPad web rendering.',
              'zh-HK':
                '與理大醫療研究團隊合作，將手部衛生合規電腦視覺模型產品化，建立 Python 推論管線將桌面端 TensorFlow 輸出轉換為輕量 JSON 串流，實現 iPad 網頁端即時渲染。',
            },
          ],
        },
        {
          id: 'dtsl',
          role: {
            en: 'Solution Consultant',
            'zh-HK': '方案顧問',
          },
          organization: {
            en: 'DTSL Hong Kong',
            'zh-HK': 'DTSL Hong Kong',
          },
          period: {
            en: 'January 2021 – January 2022',
            'zh-HK': '2021 年 1 月 – 2022 年 1 月',
          },
          bullets: [
            {
              en: 'Delivered interactive hardware and robotics prototypes using microcontroller circuits, 3D CAD modeling, laser cutting, and 3D printing for institutional client demonstrations.',
              'zh-HK':
                '運用微控制器電路、3D CAD 建模、雷射切割及 3D 列印技術，為機構客戶製作互動硬件與機械人原型作方案示範。',
            },
            {
              en: 'Translated engineering concepts into deployable VR and STEM learning curricula adopted across multiple local primary and secondary schools.',
              'zh-HK':
                '將工程概念轉化為可落地的 VR 及 STEM 教學課程，獲多間本地中小學採用。',
            },
          ],
        },
      ],

      education: [
        {
          id: 'polyu',
          degree: {
            en: 'MSc in Information Technology (Visual Computing)',
            'zh-HK': '資訊科技理學碩士（視覺計算）',
          },
          institution: {
            en: 'The Hong Kong Polytechnic University (PolyU)',
            'zh-HK': '香港理工大學（PolyU）',
          },
          period: {
            en: '2023 – 2026',
            'zh-HK': '2023 – 2026',
          },
          logoFile: 'polyu.png',
          monogram: 'PolyU',
        },
        {
          id: 'hkust',
          degree: {
            en: 'BEng in Chemical & Environmental Engineering',
            'zh-HK': '化學及環境工程學工學士',
          },
          institution: {
            en: 'The Hong Kong University of Science and Technology (HKUST)',
            'zh-HK': '香港科技大學（HKUST）',
          },
          period: {
            en: '2017 – 2020',
            'zh-HK': '2017 – 2020',
          },
          logoFile: 'hkust.png',
          monogram: 'HKUST',
        },
        {
          id: 'hkcc',
          degree: {
            en: 'Higher Diploma in Mechanical Engineering',
            'zh-HK': '機械工程高級文憑',
          },
          institution: {
            en: 'Hong Kong Community College (PolyU HKCC)',
            'zh-HK': '香港專上學院（PolyU HKCC）',
          },
          period: {
            en: '2015 – 2017',
            'zh-HK': '2015 – 2017',
          },
          logoFile: 'hkcc.png',
          monogram: 'HKCC',
        },
      ],
    },

    projects: [
      {
        id: 'ai-career-matcher',
        title: {
          en: 'AI Career Matcher',
          'zh-HK': 'AI Career Matcher',
        },
        subtitle: {
          en: 'Self-Hosted Multilingual RAG & Job Evaluation Pipeline',
          'zh-HK': '自託管多語言 RAG 與職位匹配評估管線',
        },
        kpi: {
          en: '100% Local Privacy · Automated GitHub Actions CI (7/7 Pytest Passing)',
          'zh-HK': '100% 本地私隱 · GitHub Actions 自動化 CI（7/7 Pytest 全數通過）',
        },
        summary: {
          en: 'Containerized AI pipeline ingesting English and Traditional Chinese job descriptions, scoring candidate-role fit via semantic vector search, and automating job tracking.',
          'zh-HK':
            '容器化 AI 流程，支援解析英文及繁體中文職位描述，透過語意向量檢索評估履歷匹配度並自動追蹤求職進度。',
        },
        stack: [
          'Python',
          'FastAPI',
          'Qdrant',
          'PostgreSQL',
          'Redis',
          'Dify',
          'n8n',
          'Ollama (bge-m3, qwen2.5:7b)',
          'Docker',
          'Pytest',
        ],
        link: 'https://github.com/onuswong/ai-career-matcher',
      },
      {
        id: 'cad-ocr-engine',
        title: {
          en: 'CAD Blueprint & Invoice OCR Engine (Naton Lab)',
          'zh-HK': 'CAD 建築藍圖與發票 OCR 引擎（Naton Lab）',
        },
        subtitle: {
          en: 'Automated Architectural Drawing & Document Parser',
          'zh-HK': '自動化建築圖則與單據結構化解析器',
        },
        kpi: {
          en: 'HKSTP Ideation Funded · Multi-Language CAD Extraction',
          'zh-HK': '獲 HKSTP Ideation 資助 · 多語言 CAD 圖則提取',
        },
        summary: {
          en: 'Local computer vision pipeline pairing YOLO object detection with multi-language Tesseract OCR to transform dense CAD drawings and invoices into structured signage schedules.',
          'zh-HK':
            '結合 YOLO 物件偵測與多語言 Tesseract OCR 的本地電腦視覺流程，將密集的建築 CAD 圖則及發票自動整理為結構化指示牌清單。',
        },
        stack: ['Python', 'YOLO', 'Tesseract OCR', 'OpenCV', 'Pandas'],
        statusBadge: {
          kind: 'confidential',
          label: {
            en: 'Enterprise Confidential',
            'zh-HK': '企業保密項目',
          },
        },
      },
      {
        id: 'ai-receptionist',
        title: {
          en: 'On-Premise "AI Receptionist" & Edge IoT System (Omron)',
          'zh-HK': '本地部署「AI 接待員」與邊緣物聯網系統（Omron）',
        },
        subtitle: {
          en: 'Automated Visitor Recognition & Welcome Robot Dispatch',
          'zh-HK': '自動訪客識別與迎賓機械人調度系統',
        },
        kpi: {
          en: 'Supported Lean HR Operations · Fully On-Premise',
          'zh-HK': '支援精簡人事營運 · 全本地化部署',
        },
        summary: {
          en: 'End-to-end automated front-desk edge system combining facial recognition, RFID/IR sensors, custom 3D-printed enclosures, and a NAS-hosted MQTT broker to alert hosts and dispatch a welcome robot.',
          'zh-HK':
            '端對端自動化前台邊緣系統，結合人臉識別、RFID/紅外線感測器、自製 3D 列印外殼及 NAS 託管 MQTT 代理伺服器，即時通知接待人員並調度迎賓機械人。',
        },
        stack: [
          'Python',
          'Facial Recognition',
          'MQTT',
          'Raspberry Pi',
          'Arduino',
          'RFID/IR Sensors',
          'Synology NAS',
        ],
        statusBadge: {
          kind: 'confidential',
          label: {
            en: 'Enterprise Confidential',
            'zh-HK': '企業保密項目',
          },
        },
      },
      {
        id: 'hand-hygiene-cv',
        title: {
          en: 'Healthcare Hand-Hygiene CV Pipeline (Naton Lab × PolyU)',
          'zh-HK': '醫療手部衛生電腦視覺管線（Naton Lab × PolyU）',
        },
        subtitle: {
          en: 'Real-Time TensorFlow-to-JSON Edge Inference',
          'zh-HK': '即時 TensorFlow 至 JSON 邊緣推論流程',
        },
        kpi: {
          en: 'Low-Latency iPad Web Rendering · University-Industry Commercialization',
          'zh-HK': '低延遲 iPad 網頁端渲染 · 產學研商業化合作',
        },
        summary: {
          en: 'Python inference pipeline converting heavy desktop TensorFlow outputs into lightweight JSON streams for smooth real-time visualization on clinical iPad web apps.',
          'zh-HK':
            '以 Python 建立推論管線，將桌面端 TensorFlow 模型輸出轉化為輕量級 JSON 串流，讓臨床 iPad 網頁應用流暢呈現即時視覺回饋。',
        },
        stack: ['Python', 'TensorFlow', 'Computer Vision', 'JSON Pipeline', 'Web Integration'],
        statusBadge: {
          kind: 'research',
          label: {
            en: 'University-Industry Research',
            'zh-HK': '產學研合作項目',
          },
        },
      },
    ],

    skills: [
      {
        id: 'ai-rag',
        category: {
          en: 'AI, LLM & RAG',
          'zh-HK': 'AI、大型語言模型與 RAG',
        },
        items: [
          'Local LLMs (Ollama: qwen2.5, bge-m3)',
          'RAG Pipelines',
          'Dify',
          'Prompt Engineering',
          'Vector Search (Qdrant)',
          'RAG Evaluation',
        ],
        proof: {
          en: 'Open-sourced containerized AI Career Matcher with automated CI tests.',
          'zh-HK': '開源容器化 AI Career Matcher 項目並配置自動化 CI 測試。',
        },
      },
      {
        id: 'backend-cv',
        category: {
          en: 'Backend, Automation & Computer Vision',
          'zh-HK': '後端開發、自動化與電腦視覺',
        },
        items: [
          'Python (FastAPI, Pandas, Selenium, Pytest)',
          'Computer Vision (YOLO, PyTorch, TensorFlow, Tesseract OCR)',
          'n8n',
          'Microsoft Power Automate',
          'JavaScript / Vue.js',
        ],
        proof: {
          en: 'Automated Greater China Oracle ERP workflows at Omron and shipped commercial YOLO/OCR & TensorFlow pipelines at Naton Lab.',
          'zh-HK':
            '於 Omron 自動化大中華區 Oracle ERP 流程，並於 Naton Lab 交付商用 YOLO/OCR 及 TensorFlow 視覺管線。',
        },
      },
      {
        id: 'infra-iot',
        category: {
          en: 'Infrastructure, Edge IoT & DevOps',
          'zh-HK': '基礎設施、邊緣物聯網與 DevOps',
        },
        items: [
          'Docker & Docker Compose',
          'Git & GitHub Actions CI',
          'Linux / WSL',
          'Synology NAS',
          'MQTT',
          'Raspberry Pi / Arduino',
          'Windows Server & Active Directory',
        ],
        proof: {
          en: 'Self-host multi-container AI ecosystems on Synology DS723+ and managed multi-region enterprise IT & edge IoT.',
          'zh-HK':
            '於 Synology DS723+ 自託管多容器 AI 生態系統，並管理跨區企業 IT 與邊緣物聯網系統。',
        },
      },
      {
        id: 'data-db',
        category: {
          en: 'Data & Databases',
          'zh-HK': '數據與資料庫系統',
        },
        items: [
          'PostgreSQL (SQL)',
          'Qdrant (Vector DB)',
          'Redis',
          'Pydantic / Structured JSON',
        ],
        proof: {
          en: 'Designed vector indexing, caching, and relational metadata persistence for local AI services.',
          'zh-HK': '為本地 AI 服務設計向量索引、快取機制與關聯式元數據持久化架構。',
        },
      },
    ],

    certsAndLabs: {
      certifications: [
        {
          id: 'google-ai-fundamentals',
          title: {
            en: 'Google AI Fundamentals',
            'zh-HK': 'Google AI Fundamentals',
          },
          issuer: {
            en: 'Google / Coursera',
            'zh-HK': 'Google / Coursera',
          },
          meta: {
            en: 'Dec 2026 · Credential ID: AZPPWQ1C31W2',
            'zh-HK': '2026 年 12 月 · 證書編號：AZPPWQ1C31W2',
          },
        },
        {
          id: 'google-ai-pro',
          title: {
            en: 'Google AI Professional Certificate (In Progress)',
            'zh-HK': 'Google AI Professional Certificate（修讀中）',
          },
          issuer: {
            en: 'Google / Coursera',
            'zh-HK': 'Google / Coursera',
          },
          meta: {
            en: 'Expected Jan 2027',
            'zh-HK': '預計 2027 年 1 月完成',
          },
        },
        {
          id: 'hkie-fyp',
          title: {
            en: 'Best Final Year Project (FYP) Award',
            'zh-HK': '最佳畢業專題（FYP）獎',
          },
          issuer: {
            en: 'HKIE',
            'zh-HK': '香港工程師學會（HKIE）',
          },
          meta: {
            en: '2020',
            'zh-HK': '2020',
          },
        },
        {
          id: 'hkust-presidents-cup',
          title: {
            en: "President's Cup Silver Award",
            'zh-HK': '校長盃銀獎',
          },
          issuer: {
            en: 'HKUST',
            'zh-HK': '香港科技大學（HKUST）',
          },
          meta: {
            en: '2020',
            'zh-HK': '2020',
          },
        },
      ],

      researchFocus: [
        {
          id: 'enterprise-rag',
          title: {
            en: 'Enterprise RAG Architecture',
            'zh-HK': '企業級 RAG 架構',
          },
          description: {
            en: 'Pre-retrieval RBAC permission filtering, Hybrid Search (BM25 + Dense + Reranking), and automated RAG regression evaluation.',
            'zh-HK':
              '檢索前 RBAC 權限過濾、混合檢索（BM25 + 稠密向量 + 重排序 Reranking），以及自動化 RAG 回歸評測。',
          },
        },
        {
          id: 'agentic-backend',
          title: {
            en: 'Agentic Development & Backend Rigor',
            'zh-HK': '代理式開發與後端工程嚴謹度',
          },
          description: {
            en: 'Model Context Protocol (MCP) integrations, production SQL/database patterns, and automated testing.',
            'zh-HK': 'Model Context Protocol (MCP) 整合、生產級 SQL 與資料庫架構模式，以及自動化測試。',
          },
        },
        {
          id: 'bouldering-vision',
          title: {
            en: 'Side Lab Concept: Bouldering Biomechanics & Physio Vision',
            'zh-HK': '個人實驗構想：抱石生物力學與物理治療視覺分析',
          },
          description: {
            en: 'Exploring MediaPipe pose tracking paired with a medical RAG advisor.',
            'zh-HK': '探索結合 MediaPipe 姿態追蹤與醫療 RAG 顧問的動作分析工具。',
          },
        },
      ],
    },
  },

  afterWork: {
    offDuty: {
      profileImageFile: 'profile.jpg',
      profilePlaceholderHint: {
        en: '/public/assets/afterwork/profile.jpg',
        'zh-HK': '/public/assets/afterwork/profile.jpg',
      },
      identityTags: [
        { en: 'INFP', 'zh-HK': 'INFP' },
        { en: 'Year of the Ox', 'zh-HK': '屬牛' },
        { en: 'Low-key Leo', 'zh-HK': '唔似獅子座嘅獅子座' },
      ],
      bio: {
        en: 'Once played the "IT Ip Man" (holding the fort solo—1 vs 10) and a reflective overthinker by nature. Off the clock, I trade screens for stillness, bouldering, and quiet routines to reset my rhythm.',
        'zh-HK':
          '曾經一個人扛過十個人嘅「IT 界葉問」，亦係習慣過度思考嘅內省型工程師。收工後放低螢幕，靠靜心、抱石同安靜日常幫自己重設節奏。',
      },
      quoteLabel: {
        en: 'Recent Motto',
        'zh-HK': '最近金句',
      },
      quote: {
        en: '"Know when to be an NPC, and when to step up as the main character."',
        'zh-HK': '「搞清楚自己幾時係 NPC，幾時係主角。」',
      },
      chatButtonLabel: {
        en: 'Coffee / Matcha Chat',
        'zh-HK': '咖啡 / 抹茶交流',
      },
    },

    lifeAndStillness: [
      {
        id: 'cat-companion',
        kind: 'cat',
        title: {
          en: '2007 – 2023',
          'zh-HK': '2007 – 2023',
        },
        description: {
          en: 'Sixteen years of quiet companionship—forever my favorite desk-side presence.',
          'zh-HK': '十六年安靜相伴，永遠最可靠的書桌夥伴。',
        },
        imageFile: 'cat.jpg',
        imageAspect: '4/3',
        placeholderHint: {
          en: '/public/assets/afterwork/cat.jpg',
          'zh-HK': '/public/assets/afterwork/cat.jpg',
        },
      },
      {
        id: 'japanese-sado',
        kind: 'sado',
        title: {
          en: 'Japanese Sadō',
          'zh-HK': '日本茶道',
        },
        description: {
          en: 'Drawn to Ichigo Ichie (一期一會 — cherishing each unrepeatable moment) and Wabi-Sabi (侘寂 — finding quiet beauty in imperfection).',
          'zh-HK':
            '鍾情於「一期一會」對每個獨一無二當下的珍惜，以及「侘寂（Wabi-Sabi）」在殘缺與簡樸中見美的心境。',
        },
      },
      {
        id: 'indoor-bouldering',
        kind: 'bouldering',
        title: {
          en: 'Indoor Bouldering',
          'zh-HK': '室內抱石',
        },
        description: {
          en: '"Falling is the best." Currently building a side project using computer vision to analyze climbing posture and movement.',
          'zh-HK':
            '「Fall 片最好睇 · Falling is the best。」進行中實驗專案：以電腦視覺分析抱石動作與發力姿態。',
        },
        imageFile: 'bouldering.jpg',
        imageAspect: '16/9',
        placeholderHint: {
          en: '/public/assets/afterwork/bouldering.jpg',
          'zh-HK': '/public/assets/afterwork/bouldering.jpg',
        },
      },
      {
        id: 'cantopop-90s',
        kind: 'cantopop',
        title: {
          en: '90s Hong Kong Pop',
          'zh-HK': '90 年代廣東歌',
        },
        description: {
          en: 'Timeless 90s Cantopop classics—still the best soundtrack for an evening wind-down.',
          'zh-HK': '百聽不厭的 90 年代香港廣東歌，依然是下班路上最耐聽的背景音樂。',
        },
      },
    ],

    photoBooth: {
      intro: {
        en: 'Three stillness frames from the East African plains—click any photo to view full size.',
        'zh-HK': '東非草原上的三格靜謐光影——點擊相片可放大瀏覽。',
      },
      photos: [
        {
          id: 'tanzania-1',
          frameNumber: '01',
          imageFile: 'tanzania-1.jpg',
          caption: {
            en: 'Frame 01 · Tanzania',
            'zh-HK': '影像 01 · 坦桑尼亞',
          },
          placeholderHint: {
            en: '/public/assets/afterwork/tanzania-1.jpg',
            'zh-HK': '/public/assets/afterwork/tanzania-1.jpg',
          },
        },
        {
          id: 'tanzania-2',
          frameNumber: '02',
          imageFile: 'tanzania-2.jpg',
          caption: {
            en: 'Frame 02 · Tanzania',
            'zh-HK': '影像 02 · 坦桑尼亞',
          },
          placeholderHint: {
            en: '/public/assets/afterwork/tanzania-2.jpg',
            'zh-HK': '/public/assets/afterwork/tanzania-2.jpg',
          },
        },
        {
          id: 'tanzania-3',
          frameNumber: '03',
          imageFile: 'tanzania-3.jpg',
          caption: {
            en: 'Frame 03 · Tanzania',
            'zh-HK': '影像 03 · 坦桑尼亞',
          },
          placeholderHint: {
            en: '/public/assets/afterwork/tanzania-3.jpg',
            'zh-HK': '/public/assets/afterwork/tanzania-3.jpg',
          },
        },
      ],
    },
  },

  ui: {
    modes: {
      work: { en: '09:00 Work & Impact', 'zh-HK': '09:00 專業實力' },
      afterwork: { en: '18:30 Off-Duty Me', 'zh-HK': '18:30 收工真我' },
      workShort: { en: '09:00 Work', 'zh-HK': '09:00 專業' },
      afterworkShort: { en: '18:30 Off-Duty', 'zh-HK': '18:30 真我' },
      onboardingHint: {
        en: 'Switch to meet the person behind the code',
        'zh-HK': '切換認識程式碼背後的我',
      },
    },
    valueCard: {
      role: {
        en: 'Applied AI & Automation Engineer',
        'zh-HK': '應用 AI 與自動化工程師',
      },
      mobileRoleShort: {
        en: 'Applied AI',
        'zh-HK': '應用 AI',
      },
      valueProposition: {
        en: 'Turning enterprise bottlenecks into deployed Python RPA, Computer Vision, and local RAG systems.',
        'zh-HK': '專注將企業流程痛點落地為 Python 自動化、電腦視覺與本地私有 AI 系統。',
      },
      proofPills: [
        { en: '80+ hrs/mo Reclaimed', 'zh-HK': '月省 80+ 小時人力' },
        { en: '4-Region ERP & IoT', 'zh-HK': '大中華區 ERP 與 IoT' },
        { en: 'PolyU MSc (VC)', 'zh-HK': '理大資訊科技碩士' },
      ],
      primaryCta: {
        en: 'Invite to Team / Contact',
        'zh-HK': '邀請加入團隊 / 聯絡我',
      },
      secondaryCta: {
        en: 'ATS PDF',
        'zh-HK': 'ATS 履歷 PDF',
      },
      expandLabel: {
        en: 'Expand profile summary',
        'zh-HK': '展開簡介卡片',
      },
      collapseLabel: {
        en: 'Collapse profile summary',
        'zh-HK': '收起簡介卡片',
      },
    },
    quickContact: {
      modalTitle: {
        en: 'Invite to Team / Contact',
        'zh-HK': '邀請加入團隊 / 聯絡我',
      },
      availabilityBadge: {
        en: 'Open to Full-Time AI / Python Roles in HK & Technical Chats',
        'zh-HK': '開放香港全職 AI / Python 職位及技術交流',
      },
      copiedLabel: {
        en: 'Copied!',
        'zh-HK': '已複製！',
      },
    },
    hud: {
      classicView: { en: 'Classic View', 'zh-HK': '經典履歷版' },
      interactive3D: { en: '3D Island', 'zh-HK': '返回 3D 島嶼' },
      atsPdf: { en: 'ATS PDF', 'zh-HK': 'ATS PDF' },
      overview: { en: 'Overview', 'zh-HK': '總覽' },
      copyEmail: { en: 'Copy Email', 'zh-HK': '複製電郵' },
      emailCopied: { en: 'Email copied to clipboard', 'zh-HK': '已複製電郵地址' },
      emailCopyFailed: { en: 'Unable to copy email automatically', 'zh-HK': '未能自動複製電郵' },
      close: { en: 'Close', 'zh-HK': '關閉' },
      exploreHint: {
        en: 'Auto-rotating panoramic view · Scroll to zoom · Click any landmark or dock item',
        'zh-HK': '自動全景環繞預覽 · 滾輪縮放 · 點擊任何地標或導覽項目探索',
      },
      pauseOrbit: { en: 'Pause rotation', 'zh-HK': '暫停旋轉' },
      resumeOrbit: { en: 'Resume rotation', 'zh-HK': '繼續旋轉' },
      prevZone: { en: 'Previous', 'zh-HK': '上一站' },
      nextZone: { en: 'Next', 'zh-HK': '下一站' },
      phasePlaceholderTag: {
        en: 'Phase 1 Coordinate Volume',
        'zh-HK': '第一階段座標佔位體積',
      },
    },
    preloader: {
      initializing: { en: 'Preparing portfolio workspace…', 'zh-HK': '正在準備個人作品集…' },
      creatingCanvas: { en: 'Initializing WebGL renderer…', 'zh-HK': '正在初始化 WebGL 渲染引擎…' },
      buildingTerrain: { en: 'Sculpting coastal diorama & lighting…', 'zh-HK': '正在建構海岸地形與光影…' },
      ready: { en: 'Scene ready', 'zh-HK': '場景已就緒' },
      skipToClassic: { en: 'Skip to Classic View', 'zh-HK': '直接前往經典履歷版' },
      webglUnavailableTitle: {
        en: 'Interactive 3D Unavailable on This Device',
        'zh-HK': '此裝置暫不支援互動 3D 檢視',
      },
      webglUnavailableBody: {
        en: 'WebGL is disabled or unavailable in this browser. Open Classic View for the complete resume and printable ATS PDF.',
        'zh-HK': '瀏覽器未啟用或不支援 WebGL。請開啟經典履歷版以瀏覽完整資料及列印 ATS PDF。',
      },
      openClassicNow: { en: 'Open Classic View', 'zh-HK': '開啟經典履歷版' },
      mobileCompactHint: {
        en: 'Compact viewport detected — Classic View is always one tap away.',
        'zh-HK': '偵測到行動裝置畫面，隨時可一鍵切換至經典履歷版。',
      },
    },
    sections: {
      aboutContact: { en: 'About & Contact', 'zh-HK': '關於與聯絡' },
      experience: { en: 'Work Experience', 'zh-HK': '工作經驗' },
      education: { en: 'Education', 'zh-HK': '學歷背景' },
      projects: { en: 'Selected Projects', 'zh-HK': '精選項目' },
      skills: { en: 'Technical Skills', 'zh-HK': '技術專長' },
      certificationsHonors: { en: 'Certifications & Honors', 'zh-HK': '專業認證與獎項' },
      researchFocus: { en: 'Current Research Focus', 'zh-HK': '近期研究方向' },
      proofLabel: { en: 'Applied Proof', 'zh-HK': '實戰實證' },
      viewRepository: { en: 'View GitHub Repository', 'zh-HK': '瀏覽 GitHub 專案' },
      offDuty: { en: 'Off Duty', 'zh-HK': '下班時光' },
      lifeStillness: { en: 'Life & Stillness', 'zh-HK': '生活與心境' },
      photoBooth: { en: 'Tanzania Photo Booth', 'zh-HK': '坦桑尼亞相片亭' },
      zoomPhotoHint: { en: 'Click to view full size', 'zh-HK': '點擊放大瀏覽' },
      portraitSlotPlaceholder: { en: 'Portrait slot ready', 'zh-HK': '預留個人相片位置' },
      switchToWorkBanner: {
        en: 'You are browsing 18:30 After Work mode. Looking for the professional resume?',
        'zh-HK': '目前正瀏覽 18:30 下班模式。想直接查看專業履歷與項目經驗？',
      },
      switchToWorkButton: { en: 'Switch to 09:00 Work', 'zh-HK': '切換至 09:00 工作模式' },
      atsModalTitle: { en: 'Printable ATS Resume (English)', 'zh-HK': '可列印 ATS 履歷（英文版）' },
      atsEnglishNote: {
        en: 'Generated directly from 09:00 Work data in clean single-column English for international ATS compatibility.',
        'zh-HK': '直接由 09:00 工作模式資料產生之標準英文單欄格式，方便國際 ATS 系統解析及列印。',
      },
      printSavePdf: { en: 'Print / Save as PDF', 'zh-HK': '列印 / 儲存為 PDF' },
      contactHeading: { en: 'Contact', 'zh-HK': '聯絡方式' },
      summaryHeading: { en: 'Professional Summary', 'zh-HK': '個人簡介' },
      selectedProjectsHeading: { en: 'Selected Projects', 'zh-HK': '精選項目' },
      technicalSkillsHeading: { en: 'Technical Skills', 'zh-HK': '技術專長' },
      highlightsLabel: { en: 'Highlights', 'zh-HK': '重點成果' },
      photoSlotPlaceholder: { en: 'Photo slot ready', 'zh-HK': '預留相片位置' },
      sceneErrorTitle: { en: '3D Canvas Interrupted', 'zh-HK': '3D 畫面暫時中斷' },
      sceneErrorBody: {
        en: 'The WebGL scene encountered a graphics interruption. Switch to Classic View to access the full portfolio immediately.',
        'zh-HK': 'WebGL 渲染遇到圖形中斷。請切換至經典履歷版即時瀏覽所有履歷內容。',
      },
    },
  },
};

export function t(text: LocalizedText, lang: Language): string {
  return text[lang];
}

export function getZoneById(id: ZoneId): ZoneConfig {
  const found = portfolioData.zones.find((z) => z.id === id);
  if (!found) {
    throw new Error(`Unknown zone id: ${id}`);
  }
  return found;
}

export function getActiveZonesForMode(mode: AppMode): ZoneConfig[] {
  if (mode === 'work') {
    return portfolioData.zones;
  }
  return portfolioData.zones.filter((z) => z.afterWorkActive);
}

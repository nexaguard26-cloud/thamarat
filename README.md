# Thamarat ERP - نظام المحاسبة الإنسانية

نظام ERP محاسبي متكامل للمنظمات الإنسانية في مأرب، اليمن، متوافق مع متطلبات المانحين الدوليين.

## 🌟 المميزات الرئيسية

- **محاسبة الأموال (Fund Accounting)**: إدارة صارمة للأموال المقيدة وغير المقيدة
- **تقارير المانحين**: قوالب جاهزة لـ UNDP, UNICEF, USAID, ECHO, FCDO, GIZ
- **ثنائي اللغة**: عربي/إنجليزي مع دعم RTL
- **عملات متعددة**: الريال اليمني (YER) والدولار الأمريكي (USD)
- **مسار تدقيق كامل**: immutable audit trail للتدقيق الخارجي
- **أمان متقدم**: تشفير AES-256، RBAC، الامتثال لـ IPSAS

## 🏗️ البنية التقنية

| الطبقة | التقنية |
|--------|--------|
| Frontend | React + Ant Design |
| Backend API | Node.js (NestJS) |
| Backend Workers | Python (FastAPI) |
| Database | PostgreSQL |
| Cache | Redis |
| Auth | Keycloak/OAuth2 |
| Storage | MinIO/S3 |

## 📦 الوحدات الأساسية

1. **المحاسبة العامة (GL)**: القيد المزدوج، ميزان المراجعة، القوائم المالية
2. **إدارة Funds**: أموال مقيدة/غير مقيدة، تتبع المنح
3. **الميزانيات**: بنود الميزانية، التنبيهات، Budget vs Actual
4. **المشتريات**: PR → RFQ → PO → GRN → Invoice
5. **المخازن**: جرد، تتبع، تقارير المخزون
6. **الموارد البشرية**: ملفات الموظفين، الحضور، التقييمات
7. **الرواتب**: حساب الرواتب، الضرائب، التقارير
8. **الأصول الثابتة**: الإهلاك، التحويل، الإتلاف
9. **التقارير**: قوالب المانحين، لوحة المعلومات

## 🚀 البدء السريع

### متطلبات النظام

- Docker & Docker Compose
- Node.js 18+
- Python 3.11+
- PostgreSQL 15+

### التثبيت

```bash
# استنساخ المشروع
git clone https://github.com/nexaguard26-cloud/thamarat.git
cd thamarat

# تشغيل باستخدام Docker
docker-compose up -d

# أو التثبيت اليدوي
npm install
cd backend && npm install
cd ../frontend && npm install
```

### التشغيل

```bash
# تطوير
docker-compose -f docker-compose.dev.yml up

# الإنتاج
docker-compose -f docker-compose.prod.yml up -d
```

## 📚 الوثائق

- [دليل المستخدم](./docs/user-guide.md)
- [وثائق API](./docs/api.md)
- [دليل المطور](./docs/developer.md)
- [متطلبات المانحين](./docs/donor-requirements.md)

## 🔒 الأمان والامتثال

- ✅ IPSAS compliant
- ✅ IFRS for NPO
- ✅ US GAAP compatible
- ✅ HACT framework
- ✅ AES-256 encryption
- ✅ TLS 1.3
- ✅ GDPR-like data protection

## 👥 الفريق

**الجهة المنفذة:** NexaGuard_Ye AI Solutions

## 📄 الرخصة

MIT License

---

**تاريخ الإنشاء:** 2026-08-01

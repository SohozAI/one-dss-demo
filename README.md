# ONE-DSS

**ওয়ান-ডিএসএস** — সমাজসেবা অধিদফতর, বাংলাদেশ-এর সেবাগুলো এক জায়গা থেকে দেওয়ার জন্য একটি বাংলা প্রোটোটাইপ।

**লাইভ ডেমো:** https://onedss.services

## এটি কী

- সমাজসেবা অধিদফতরের ৪৩টি সেবা (ভাতা, প্রতিষ্ঠানে ভর্তি, অনুমোদন, জনবল ব্যবস্থাপনা ইত্যাদি) একটি পোর্টালে।
- কনফিগারেশন-নির্ভর: প্রতিটি সেবার ফরম, যোগ্যতার নিয়ম ও অনুমোদনের ধাপ আলাদা কোড না লিখে তথ্য হিসেবে লেখা হয়।
- অধিদফতরের ১,০৩৬টি মাঠ-অফিসের তথ্যের ওপর ভিত্তি করে তৈরি।
- বাংলা প্রথম, সহজ ভাষা, WCAG AA (Web Content Accessibility Guidelines) মান অনুসরণ।
- ডেমোতে শুধু নমুনা তথ্য ব্যবহার করা হয়েছে।

## এই রিপোজিটরিতে কী আছে

- [`packages/form-engine`](packages/form-engine) — ওয়ান-ডিএসএস-এর ফরম ইঞ্জিন: আবেদন ফরম, যোগ্যতার শর্ত ও অগ্রাধিকার স্কোর তথ্য হিসেবে লেখার জন্য একটি আলাদা প্যাকেজ, উদাহরণ ও টেস্টসহ।
- পুরোনো ডেমো ঠিকানা (`sohozai.github.io/one-dss-demo`) থেকে https://onedss.services-এ পাঠানোর ফাইল (`index.html`, `404.html`, `sw.js`)।

অ্যাপ্লিকেশনের বাকি সোর্স কোড এখনো এখানে যুক্ত করা হয়নি।

---

## English

**ONE-DSS** is a Bengali-first, single-window service platform prototype for the Department of Social Services (DSS), Bangladesh.

**Live demo:** https://onedss.services

- 43 DSS services (allowances, institution admissions, approvals, staff management) in one portal.
- Config-driven: each service's forms, eligibility rules and approval steps are defined as data, not custom code.
- Built on a knowledge base of DSS's 1,036 field offices.
- Bengali-first, plain language, aiming for WCAG AA accessibility.
- The demo uses mock data only.

**This repository contains:**

- [`packages/form-engine`](packages/form-engine) — the ONE-DSS form engine: a standalone package for defining application forms, eligibility rules and priority scoring as data, with an example and tests.
- The redirect from the old demo address (`sohozai.github.io/one-dss-demo`) to https://onedss.services (`index.html`, `404.html`, `sw.js`).

The rest of the application source has not been added here yet.

## লাইসেন্স / License

এই রিপোজিটরির ফাইলগুলো [MIT লাইসেন্স](LICENSE)-এর আওতায় প্রকাশিত।

The files in this repository are released under the [MIT License](LICENSE).

import { FlickeringGrid } from "@/components/ui/flickering-grid";
import { cn } from "@/lib/utils";
import { motion } from "motion/react";

export const Highlight = ({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) => {
  return (
    <span
      className={cn(
        "p-1 py-0.5 font-medium dark:font-semibold bg-gradient-to-r from-indigo-500 via-purple-500 to-cyan-400 bg-clip-text text-transparent",
        className,
      )}
    >
      {children}
    </span>
  );
};

export const BLUR_FADE_DELAY = 0.15;

export const siteConfig = {
  name: "Eduropy",
  description:
    "Kurs məzmununun yaradılmasını asanlaşdıran süni intellekt dəstəkli platforma",
  cta: "Yaratmağa Başla",
  url: process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000",
  keywords: [
    "AI Kurs Generasiyası",
    "Təhsil Texnologiyası",
    "E-təhsil Platforması",
    "Kurs Yaratma",
    "AI Təhsil",
    "Öyrənmə İdarəetməsi",
  ],
  links: {
    email: "ramin@eduropy.com",
    twitter: "https://twitter.com/eduropy",
    discord: "https://discord.gg/eduropy",
    github: "https://github.com/eduropy",
    instagram: "https://instagram.com/eduropy",
  },
  nav: {
    links: [
      { id: 1, name: "Ana Səhifə", href: "#hero" },
      { id: 2, name: "Necə İşləyir", href: "#bento" },
      { id: 3, name: "Xüsusiyyətlər", href: "#features" },
      { id: 4, name: "Qiymətlər", href: "#pricing" },
    ],
  },
  hero: {
    badgeIcon: (
      <svg
        width="16"
        height="16"
        viewBox="0 0 16 16"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="dark:fill-white fill-indigo-600"
      >
        <path d="M8 1L10.5 3L14 2.5L13.5 6L16 8L13.5 10L14 13.5L10.5 13L8 15L5.5 13L2 13.5L2.5 10L0 8L2.5 6L2 2.5L5.5 3L8 1Z" />
        <circle cx="8" cy="8" r="3" />
      </svg>
    ),
    badge: "AI-gücü ilə kurs generasiyası",
    title: "İdeyaları AI ilə İnteraktiv Kurslara Çevirin",
    description:
      "Peşəkar, cəlbedici təhsil məzmunu yaradın. Eduropy-nin AI tədrisi məqsədlərinizi başa düşür və interaktiv elementlər, qiymətləndirmələr və multimedia məzmunu ilə hərtərəfli kurslar generasiya edir.",
    cta: {
      primary: {
        text: "Pulsuz Başla",
        href: "#",
      },
      secondary: {
        text: "Demo İzlə",
        href: "#",
      },
    },
  },
  companyShowcase: {
    companyLogos: [
      {
        id: 1,
        name: "Harvard University",
        logo: (
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 bg-indigo-600 rounded-full flex items-center justify-center">
              <span className="text-white font-bold text-xs">H</span>
            </div>
            <span className="text-sm font-semibold">Harvard</span>
          </div>
        ),
      },
      {
        id: 2,
        name: "MIT",
        logo: (
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 bg-purple-600 rounded-full flex items-center justify-center">
              <span className="text-white font-bold text-xs">MIT</span>
            </div>
            <span className="text-sm font-semibold">MIT</span>
          </div>
        ),
      },
      {
        id: 3,
        name: "Stanford",
        logo: (
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 bg-cyan-600 rounded-full flex items-center justify-center">
              <span className="text-white font-bold text-xs">S</span>
            </div>
            <span className="text-sm font-semibold">Stanford</span>
          </div>
        ),
      },
      {
        id: 4,
        name: "Coursera",
        logo: (
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 bg-green-600 rounded-full flex items-center justify-center">
              <span className="text-white font-bold text-xs">C</span>
            </div>
            <span className="text-sm font-semibold">Coursera</span>
          </div>
        ),
      },
      {
        id: 5,
        name: "edX",
        logo: (
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center">
              <span className="text-white font-bold text-xs">X</span>
            </div>
            <span className="text-sm font-semibold">edX</span>
          </div>
        ),
      },
      {
        id: 6,
        name: "Khan Academy",
        logo: (
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 bg-amber-600 rounded-full flex items-center justify-center">
              <span className="text-white font-bold text-xs">K</span>
            </div>
            <span className="text-sm font-semibold">Khan Academy</span>
          </div>
        ),
      },
      {
        id: 7,
        name: "Udemy",
        logo: (
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 bg-red-600 rounded-full flex items-center justify-center">
              <span className="text-white font-bold text-xs">U</span>
            </div>
            <span className="text-sm font-semibold">Udemy</span>
          </div>
        ),
      },
      {
        id: 8,
        name: "Blackboard",
        logo: (
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 bg-slate-600 rounded-full flex items-center justify-center">
              <span className="text-white font-bold text-xs">B</span>
            </div>
            <span className="text-sm font-semibold">Blackboard</span>
          </div>
        ),
      },
    ],
  },
  benefits: [
    {
      id: 1,
      text: "AI avtomatlaşdırma ilə kurs yaratma vaxtını 90% azaldın.",
      image: "/Device-6.png",
    },
    {
      id: 2,
      text: "Fərdiləşdirilmiş məzmunla tələbə cəlbediciliyini artırın.",
      image: "/Device-7.png",
    },
    {
      id: 3,
      text: "Ağıllı kurs generasiyası ilə təhsil təsiriniziə miqyasını artırın.",
      image: "/Device-8.png",
    },
    {
      id: 4,
      text: "Adaptiv AI-dəstəkli pedaqogika ilə öyrənmə nəticələrini təkmilləşdirin.",
      image: "/Device-1.png",
    },
  ],
  growthSection: {
    title: "✨ Gələcəyin Təhsil Platforması ✨",
    description:
      "🚀 Yeni nəsil AI gücü ilə təhsil aləmində inqilab yaradın. Hər dərs, hər məzmun, hər tələbə üçün mükəmməl uyğunlaşma - bu gələcəyin təhsilidir! 🎯",
    items: [
      {
        id: 1,
        content: (
          <div className="relative flex size-full items-center justify-center overflow-hidden rounded-2xl bg-gradient-to-br from-purple-900/30 via-violet-800/30 to-fuchsia-900/30 backdrop-blur-sm border border-violet-500/20">
            <div className="absolute inset-0 bg-gradient-to-br from-violet-600/20 to-fuchsia-600/20 animate-pulse"></div>
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-violet-500/10 via-transparent to-transparent"></div>
            <motion.div
              initial={{ scale: 0.8, rotateY: 0 }}
              animate={{ scale: [0.8, 1.1, 1], rotateY: [0, 180, 360] }}
              transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
              className="relative z-10 text-center p-6"
            >
              <div className="text-7xl font-bold mb-4 bg-gradient-to-r from-violet-400 via-purple-500 to-fuchsia-500 bg-clip-text text-transparent filter drop-shadow-lg">
                🧠
              </div>
              <motion.h3
                className="text-2xl font-bold mb-3 bg-gradient-to-r from-white to-violet-200 bg-clip-text text-transparent"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.5 }}
              >
                AI Beyni 🔮
              </motion.h3>
              <motion.p
                className="text-sm font-medium text-violet-100/90"
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 1 }}
              >
                Düşünən, öyrənən, uyğunlaşan AI 💫
              </motion.p>
            </motion.div>
            <div className="absolute top-4 right-4 w-3 h-3 bg-fuchsia-400 rounded-full animate-ping"></div>
            <div className="absolute bottom-4 left-4 w-2 h-2 bg-violet-400 rounded-full animate-bounce"></div>
          </div>
        ),
        title: "🎯 Süni Zəka Mükəmməlliyi",
        description:
          "🔥 Hər tələbənin DNA-sını oxuyan AI! Öyrənmə tərzini, sürətini, maraqlarını analiz edərək saniyələrdə fərdi təhsil planı hazırlayır. Bu artıq fantastika deyil - bu gerçəklikdir! ⚡",
      },
      {
        id: 2,
        content: (
          <div className="relative flex size-full items-center justify-center overflow-hidden rounded-2xl bg-gradient-to-br from-cyan-900/30 via-blue-800/30 to-indigo-900/30 backdrop-blur-sm border border-cyan-500/20">
            <div className="absolute inset-0 bg-gradient-to-br from-cyan-500/10 to-blue-600/10 animate-pulse"></div>
            <motion.div
              initial={{ scale: 0.5 }}
              animate={{ scale: [0.5, 1.2, 1] }}
              transition={{ duration: 3, repeat: Infinity }}
              className="relative z-10"
            ></motion.div>
            <motion.div
              className="absolute inset-0 flex items-center justify-center"
              initial={{ opacity: 0 }}
              animate={{ opacity: [0, 1, 0] }}
              transition={{ duration: 2, repeat: Infinity }}
            >
              <div className="text-4xl font-bold text-cyan-300">🌍</div>
            </motion.div>
            <div className="absolute top-2 left-2 flex space-x-1">
              {[...Array(3)].map((_, i) => (
                <motion.div
                  key={i}
                  className="w-2 h-2 bg-cyan-400 rounded-full"
                  animate={{ scale: [0, 1, 0] }}
                  transition={{
                    duration: 1.5,
                    delay: i * 0.2,
                    repeat: Infinity,
                  }}
                />
              ))}
            </div>
          </div>
        ),
        title: "🌟 Qlobal İmperium",
        description:
          "🗺️ Dünyanın hər yerindən milyonlarla tələbəyə çatın! 150+ dildə avtomatik tərcümə, kültürel uyğunlaşma və lokal qaydaları! Sizin platformunuz - dünya sizin sinifxananızdır! 🚀",
      },
      {
        id: 3,
        content: (
          <div className="relative flex size-full items-center justify-center overflow-hidden rounded-2xl bg-gradient-to-br from-amber-900/30 via-orange-800/30 to-red-900/30 backdrop-blur-sm border border-amber-500/20">
            <FlickeringGrid
              className="absolute inset-0 size-full"
              squareSize={3}
              gridGap={4}
              color="#F59E0B"
              maxOpacity={0.8}
              flickerChance={0.3}
            />
            <motion.div
              initial={{ y: 50, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ duration: 1 }}
              className="relative z-20 text-center p-6"
            >
              <motion.div
                className="text-8xl font-bold mb-4 filter drop-shadow-lg"
                animate={{
                  textShadow: [
                    "0 0 20px #F59E0B",
                    "0 0 40px #F59E0B",
                    "0 0 20px #F59E0B",
                  ],
                }}
                transition={{ duration: 1.5, repeat: Infinity }}
              >
                ⚡
              </motion.div>
              <motion.h3
                className="text-2xl font-bold mb-3 bg-gradient-to-r from-yellow-300 to-orange-400 bg-clip-text text-transparent"
                animate={{ scale: [1, 1.05, 1] }}
                transition={{ duration: 2, repeat: Infinity }}
              >
                Şimşək Sürəti ⚡
              </motion.h3>
              <p className="text-sm font-bold text-amber-100">
                Nano-saniyələrdə nəticə! ⚡
              </p>
            </motion.div>
            <motion.div
              className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-yellow-400 to-orange-500"
              animate={{ scaleX: [0, 1, 0] }}
              transition={{ duration: 2, repeat: Infinity }}
            />
          </div>
        ),
        title: "⚡ Işığın Sürəti",
        description:
          "💨 Konseptdən hazır kursa 30 saniyə! Beyin dalğaları sürətində məzmun yaratma. AI-mız düşüncələrinizi oxuyub avtomatik kursa çevirir! Sihir? Yox, texnologiya! 🎪",
      },
      {
        id: 4,
        content: (
          <div className="relative flex size-full items-center justify-center overflow-hidden rounded-2xl bg-gradient-to-br from-emerald-900/30 via-green-800/30 to-teal-900/30 backdrop-blur-sm border border-emerald-500/20">
            <div className="absolute inset-0 bg-gradient-to-br from-emerald-500/10 to-teal-600/10"></div>
            <motion.div
              initial={{ scale: 0.5, rotate: -180 }}
              animate={{
                scale: [0.5, 1.3, 1],
                rotate: [-180, 0, 180, 360],
              }}
              transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
              className="text-8xl font-bold filter drop-shadow-2xl"
            >
              📊
            </motion.div>
            <motion.div
              className="absolute inset-0 flex items-center justify-center"
              initial={{ opacity: 0 }}
              animate={{ opacity: [0, 0.5, 0] }}
              transition={{ duration: 3, repeat: Infinity }}
            >
              <div className="w-32 h-32 border-4 border-emerald-400/30 rounded-full"></div>
            </motion.div>
            <motion.div
              className="absolute bottom-6 left-6 right-6 text-center backdrop-blur-sm bg-emerald-900/20 rounded-xl p-3 border border-emerald-400/20"
              initial={{ y: 50, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 1 }}
            >
              <h3 className="text-xl font-bold mb-2 bg-gradient-to-r from-emerald-300 to-teal-300 bg-clip-text text-transparent">
                Gələcək Analitika 🔮
              </h3>
              <p className="text-xs font-bold text-emerald-100">
                Prediktiv AI gələcəyi görür! 👁️
              </p>
            </motion.div>
            {[...Array(5)].map((_, i) => (
              <motion.div
                key={i}
                className="absolute w-1 h-1 bg-emerald-400 rounded-full"
                style={{
                  top: `${20 + i * 15}%`,
                  left: `${10 + i * 20}%`,
                }}
                animate={{
                  scale: [0, 1, 0],
                  opacity: [0, 1, 0],
                }}
                transition={{
                  duration: 2,
                  delay: i * 0.3,
                  repeat: Infinity,
                }}
              />
            ))}
          </div>
        ),
        title: "🚀 Gələcəyi Görən AI",
        description:
          "🔮 Tələbələrin performansını 6 ay əvvəl proqnozlaşdırır! Hansı material çətin gələcək, kim kömək ehtiyac edəcək - hamısını əvvəlcədən bilir. Bu artıq elmi-fantastika deyil! 🎯",
      },
    ],
  },
  pricingSection: {
    title: "Planınızı Seçin",
    description: "Hər təhsilçinin ehtiyaclarına uyğun çevik qiymət seçimləri",
    plans: [
      {
        id: 1,
        name: "Təhsilçi",
        price: 0,
        interval: "ay",
        description: "Başlayan fərdi təhsilçilər üçün mükəmməl",
        features: [
          "3-ə qədər kurs",
          "Əsas AI məzmun generasiyası",
          "Standart şablonlar",
          "İcma dəstəyi",
          "Əsas analitika",
        ],
        cta: "Pulsuz Başla",
        popular: false,
      },
      {
        id: 2,
        name: "Peşəkar",
        price: 29,
        interval: "ay",
        description: "Ciddi təhsilçilər və kiçik təşkilatlar üçün",
        features: [
          "Limitsiz kurslar",
          "Qabaqcıl AI xüsusiyyətləri",
          "Fərdi şablonlar",
          "Prioritet dəstək",
          "Qabaqcıl analitika",
          "Ağ etiket seçimləri",
          "API girişi",
        ],
        cta: "Sınaq Başla",
        popular: true,
      },
      {
        id: 3,
        name: "Müəssisə",
        price: "Fərdi",
        interval: "",
        description: "Böyük təşkilatlar və təşkilatlar üçün",
        features: [
          "Peşəkardakı hər şey",
          "Fərdi AI təlimi",
          "Xüsusi dəstək",
          "Qabaqcıl təhlükəsizlik",
          "Fərdi inteqrasiyalar",
        ],
        cta: "Satışla Əlaqə",
        popular: false,
      },
    ],
  },
  testimonialSection: {
    title: "Dünyada Təhsilçilər Tərəfindən Sevilir",
    description: "Təhsilçilərin Eduropy haqqında dediklərini görün",
    testimonials: [
      {
        id: 1,
        content:
          "Eduropy kursları necə yaratdığımı dəyişdirdi. Əvvəl həftələr çəkən iş indi saatlar çəkir. AI pedaqogikanı həqiqətən təəsüratverici şəkildə başa düşür.",
        author: {
          name: "Dr. Aysel Məmmədova",
          title: "Kompüter Elmləri Professoru",
          company: "Bakı Dövlət Universiteti",
          image:
            "https://images.unsplash.com/photo-1494790108755-2616b9a3c8a7?w=100&h=100&fit=crop&crop=face",
        },
      },
      {
        id: 2,
        content:
          "Adaptiv öyrənmə yolları xüsusiyyəti inanılmazdır. Tələbələrim əvvəlkindən daha cəlbedici və öyrənmə nəticələrində fərqi görə bilirəm.",
        author: {
          name: "Prof. Rauf Hüseynov",
          title: "Onlayn Öyrənmə Direktoru",
          company: "ADA Universiteti",
          image:
            "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&h=100&fit=crop&crop=face",
        },
      },
      {
        id: 3,
        content:
          "Korporativ təlimçi olaraq Eduropy bizim işə qəbul prosesimizi inqilab etdi. Anlayış ballarını yaxşılaşdırarkən təlim vaxtını yarıya endirdik.",
        author: {
          name: "Ləman Qasımova",
          title: "Öyrənmə və İnkişaf Meneceri",
          company: "TechCorp MMC",
          image:
            "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=100&h=100&fit=crop&crop=face",
        },
      },
    ],
  },
  testimonials: [
    {
      id: "1",
      name: "Dr. Aysel Məmmədova",
      role: "Kompüter Elmləri Professoru, Bakı Dövlət Universiteti",
      img: "https://images.unsplash.com/photo-1494790108755-2616b9a3c8a7?w=100&h=100&fit=crop&crop=face",
      description:
        "Eduropy kursları necə yaratdığımı dəyişdirdi. Əvvəl həftələr çəkən iş indi saatlar çəkir. AI pedaqogikanı həqiqətən təəsüratverici şəkildə başa düşür.",
    },
    {
      id: "2",
      name: "Prof. Rauf Hüseynov",
      role: "Onlayn Öyrənmə Direktoru, ADA Universiteti",
      img: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&h=100&fit=crop&crop=face",
      description:
        "Adaptiv öyrənmə yolları xüsusiyyəti inanılmazdır. Tələbələrim əvvəlkindən daha cəlbedici və öyrənmə nəticələrində fərqi görə bilirəm.",
    },
    {
      id: "3",
      name: "Ləman Qasımova",
      role: "Öyrənmə və İnkişaf Meneceri, TechCorp MMC",
      img: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=100&h=100&fit=crop&crop=face",
      description:
        "Korporativ təlimçi olaraq Eduropy bizim işə qəbul prosesimizi inqilab etdi. Anlayış ballarını yaxşılaşdırarkən təlim vaxtını yarıya endirdik.",
    },
    {
      id: "4",
      name: "Cavid İbrahimov",
      role: "Orta Məktəb Müəllimi",
      img: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100&h=100&fit=crop&crop=face",
      description:
        "Tələbələrim Eduropy-nin generasiya etdiyi interaktiv elementləri sevirlər. Bu, sinfimi çox daha cəlbedici və dinamik etdi.",
    },
    {
      id: "5",
      name: "Dr. Nigar Əliyeva",
      role: "Təhsil Texnologiyası Tədqiqatçısı",
      img: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=100&h=100&fit=crop&crop=face",
      description:
        "AI-nin müxtəlif öyrənmə üslublarını başa düşməsi diqqətəlayiqdir. Həqiqətən fərdiləşdirilmiş təhsil təcrübələri yaradır.",
    },
    {
      id: "6",
      name: "Ramil Quliyev",
      role: "Korporativ Təlim Direktoru",
      img: "https://images.unsplash.com/photo-1566492031773-4f4e44671d66?w=100&h=100&fit=crop&crop=face",
      description:
        "Eduropy bizim təlim infrastrukturumuza əsas oldu. Yalnız kurs inkişaf vaxtına qənaət etməkdə ROI investisiyanı doğrulayır.",
    },
  ],
  quoteSection: {
    quote:
      "Eduropy təhsil məzmunu yaratma tərzimi tamamilə dəyişdirdi. Əvvəl həftələr çəkən iş indi yalnız saatlarda bitir və keyfiyyət əvvəlkindən daha yaxşıdır.",
    author: {
      name: "Dr. Sarah Johnson",
      role: "Təhsil Professoru",
      image:
        "https://images.unsplash.com/photo-1494790108755-2616b9a3c8a7?w=100&h=100&fit=crop&crop=face",
    },
  },
  faqSection: {
    title: "Tez-tez soruşulan suallar",
    description: "Eduropy haqqında bilməli olduğunuz hər şey",
    faQitems: [
      {
        id: 1,
        question: "AI kurs generasiyası necə işləyir?",
        answer:
          "AI-mız kurs məqsədlərinizi, hədəf auditoriyanızı və mövzu materialını təhlil edir və avtomatik olaraq dərslər, fəaliyyətlər, qiymətləndirmələr və multimedia elementləri daxil olmaqla strukturlaşdırılmış məzmun generasiya edir. AI pedaqoji ən yaxşı praktikalarda təlim alıb və müxtəlif öyrənmə üslubları və təhsil səviyyələrinə uyğunlaşa bilir.",
      },
      {
        id: 2,
        question: "AI-generasiya olunmuş məzmunu fərdiləşdirə bilərəmmi?",
        answer:
          "Əlbəttə! Bütün AI-generasiya olunmuş məzmun tamamilə redaktə edilə bilər. Mətni dəyişə bilər, öz materiallarınızı əlavə edə bilər, strukturu düzəldə bilər və kursu tədris tərzinizə uyğun fərdiləşdirə bilərsiniz. AI-i güclü təməl təmin edən tədris köməkçiniz kimi düşünün.",
      },
      {
        id: 3,
        question: "Məzmun və tələbə məlumatlarım təhlükəsizdirmi?",
        answer:
          "Əlbəttə! Təhlükəsizlik bizim əsas prioritetimizdir. Biz beynəlxalq standartlara uyğun olaraq bütün məlumatlar üçün yeni nəsil şifrələmə və blokçeyn texnologiyası istifadə edirik. Kurslarınız və tələbə məlumatları mərkəzləşdirilməmiş və tam şəffaf şəkildə təhlükəsiz saxlanılır. Siz məzmununuzun və məlumatlarınızın tam sahibisiniz - heç vaxt üçüncü tərəflərlə paylaşılmır.",
      },
      {
        id: 4,
        question: "Eduropy hansı fənlərə kömək edə bilər?",
        answer:
          "Eduropy bütün fənlər və təhsil səviyyələrində işləyir, K-12-dən ali təhsilə və korporativ təlimə qədər. AI-mız müxtəlif təhsil məzmununda təlim alıb və riyaziyyat, ədəbiyyat, elm, biznes və ya ixtisaslaşdırılmış texniki fənlər olsun, istənilən sahəyə uyğunlaşa bilir.",
      },
      {
        id: 5,
        question: "Həqiqətən nə qədər vaxt qənaət edir?",
        answer:
          "Təhsilçilərin əksəriyyəti kurs yaratma vaxtlarının 80-90%-ni qənaət etdiklərini bildirir. Adətən inkişaf etdirilməsi həftələr çəkən kurs saatlarda generasiya edilə bilər, qalan vaxt sıfırdan başlamaq əvəzinə fərdiləşdirməyə və təkmilləşdirməyə sərf olunur.",
      },
    ],
  },
  footerSection: {
    copyright: "© 2025 Eduropy. Bütün hüquqlar qorunur.",
    links: [
      {
        title: "Şirkət",
        links: [
          { id: 5, title: "Haqqında", url: "#" },
          { id: 6, title: "Məxfilik siyasəti", url: "#" },
        ],
      },
    ],
  },
  footerLinks: [
    {
      title: "Məhsul",
      links: [
        { id: 1, title: "Xüsusiyyətlər", url: "#features" },
        { id: 2, title: "Qiymətlər", url: "#pricing" },
        { id: 3, title: "API", url: "#" },
        { id: 4, title: "İnteqrasiyalar", url: "#" },
      ],
    },
    {
      title: "Şirkət",
      links: [
        { id: 5, title: "Haqqında", url: "#" },
        { id: 6, title: "Blog", url: "#" },
        { id: 7, title: "Karyera", url: "#" },
        { id: 8, title: "Əlaqə", url: "#" },
      ],
    },
    {
      title: "Resurslar",
      links: [
        { id: 9, title: "Sənədlər", url: "#" },
        { id: 10, title: "Yardım Mərkəzi", url: "#" },
        { id: 11, title: "İcma", url: "#" },
        { id: 12, title: "Şablonlar", url: "#" },
      ],
    },
    {
      title: "Hüquqi",
      links: [
        { id: 13, title: "Gizlilik Siyasəti", url: "#" },
        { id: 14, title: "Xidmət Şərtləri", url: "#" },
        { id: 15, title: "Kuki Siyasəti", url: "#" },
        { id: 16, title: "AI Etikası", url: "#" },
      ],
    },
  ],
};

export type SiteConfig = typeof siteConfig;

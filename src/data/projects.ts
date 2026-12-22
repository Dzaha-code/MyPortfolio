/**
 * DZANX — selected missions.
 * Replace `demoUrl` / `repoUrl` with the real destinations when they exist.
 * A `null` link is simply not rendered — never a dead button, never a pending badge.
 */

export type ProjectCategory = 'fullstack' | 'frontend' | 'uiux';

type Bi = { en: string; id: string };

export type Project = {
  number: string;
  catalog: string;
  slug: string;
  title: Bi;
  context: Bi;
  categories: ProjectCategory[];
  role: Bi;
  stack: string[];
  type: Bi;
  status: Bi;
  image: string;
  imageAlt: Bi;
  description: Bi;
  demoUrl: string | null;
  repoUrl: string | null;
  caseStudy: {
    problem: Bi;
    approach: Bi[];
    takeaways: Bi[];
  };
};

export const projects: Project[] = [
  {
    number: '01',
    catalog: 'MSN-01',
    slug: 'school-extracurricular',
    title: {
      en: 'School Extracurricular Website',
      id: 'Website Ekstrakurikuler Sekolah',
    },
    context: {
      en: 'SMKN 13 Bandung',
      id: 'SMKN 13 Bandung',
    },
    categories: ['fullstack'],
    role: {
      en: 'Fullstack Developer & UI/UX Designer',
      id: 'Fullstack Developer & Desainer UI/UX',
    },
    stack: ['PHP', 'Laravel', 'MySQL', 'Tailwind CSS'],
    type: { en: 'Web application', id: 'Aplikasi web' },
    status: { en: 'Academic build', id: 'Proyek sekolah' },
    image: '/assets/images/mission-extracurricular.svg',
    imageAlt: {
      en: 'Abstract monochrome diagram of activity nodes orbiting a central hub on a dashed grid.',
      id: 'Diagram monokrom abstrak berisi simpul kegiatan yang mengorbit pusat di atas kisi putus-putus.',
    },
    description: {
      en: 'A website concept that gathers SMKN 13 Bandung’s extracurricular activities into one clear, browsable place — built end to end, from interface to database.',
      id: 'Konsep website yang mengumpulkan kegiatan ekstrakurikuler SMKN 13 Bandung dalam satu tempat yang jelas dan mudah ditelusuri — dibangun dari antarmuka hingga basis data.',
    },
    demoUrl: null,
    repoUrl: null,
    caseStudy: {
      problem: {
        en: 'Extracurricular information at school is easy to scatter — announcements, lists, and schedules end up in different places. The goal was a single place where activities are easy to find and compare.',
        id: 'Informasi ekstrakurikuler di sekolah mudah tersebar — pengumuman, daftar, dan jadwal berada di tempat berbeda. Tujuannya satu tempat yang membuat kegiatan mudah ditemukan dan dibandingkan.',
      },
      approach: [
        {
          en: 'Mapped the main activities and the details a student actually looks for before designing anything.',
          id: 'Memetakan kegiatan utama dan detail yang benar-benar dicari siswa sebelum merancang apa pun.',
        },
        {
          en: 'Sketched the page structure and visual hierarchy first so the interface stayed calm and predictable.',
          id: 'Membuat sketsa struktur halaman dan hierarki visual lebih dulu agar antarmuka tetap tenang dan mudah ditebak.',
        },
        {
          en: 'Built it with Laravel and PHP, stored activity data in MySQL, and shaped the interface with Tailwind CSS.',
          id: 'Membangunnya dengan Laravel dan PHP, menyimpan data kegiatan di MySQL, dan membentuk antarmukanya dengan Tailwind CSS.',
        },
      ],
      takeaways: [
        {
          en: 'A clear content structure matters more than decoration.',
          id: 'Struktur konten yang jelas lebih penting daripada dekorasi.',
        },
        {
          en: 'Laravel’s conventions keep a small school project organised as it grows.',
          id: 'Konvensi Laravel menjaga proyek sekolah tetap rapi saat berkembang.',
        },
        {
          en: 'Designing the data before the screen makes the interface simpler.',
          id: 'Merancang data sebelum layar membuat antarmuka lebih sederhana.',
        },
      ],
    },
  },
  {
    number: '02',
    catalog: 'MSN-02',
    slug: 'study-blog',
    title: {
      en: 'Study Blog',
      id: 'Study Blog',
    },
    context: {
      en: 'Personal publication',
      id: 'Publikasi pribadi',
    },
    categories: ['frontend'],
    role: {
      en: 'Frontend Developer & Writer',
      id: 'Frontend Developer & Penulis',
    },
    stack: ['React JS', 'Tailwind CSS', 'JavaScript'],
    type: { en: 'Web publication', id: 'Publikasi web' },
    status: { en: 'Self-initiated', id: 'Inisiatif sendiri' },
    image: '/assets/images/mission-studyblog.svg',
    imageAlt: {
      en: 'Abstract monochrome editorial layout with headline bars, text lines, and an index column.',
      id: 'Tata letak editorial monokrom abstrak dengan blok judul, baris teks, dan kolom indeks.',
    },
    description: {
      en: 'A personal study log where I write down what I learn so it can be revisited, refined, and shared with classmates.',
      id: 'Catatan belajar pribadi tempat saya menuliskan apa yang dipelajari agar bisa ditinjau ulang, dipertajam, dan dibagikan ke teman sekelas.',
    },
    demoUrl: null,
    repoUrl: null,
    caseStudy: {
      problem: {
        en: 'Learning notes live in notebooks and chat threads and quietly disappear. I wanted a public record of what I study — readable, orderly, and easy to update.',
        id: 'Catatan belajar tersebar di buku dan utas obrolan lalu menghilang perlahan. Saya ingin catatan studi yang bisa dibaca publik — enak dibaca, tertata, dan mudah diperbarui.',
      },
      approach: [
        {
          en: 'Treated each entry as a small lesson: one topic, one clear takeaway.',
          id: 'Memperlakukan setiap entri sebagai pelajaran kecil: satu topik, satu inti yang jelas.',
        },
        {
          en: 'Built a calm reading layout with React JS and Tailwind CSS, keeping typography and spacing consistent across posts.',
          id: 'Membangun tata letak baca yang tenang dengan React JS dan Tailwind CSS, menjaga tipografi dan jarak konsisten di semua tulisan.',
        },
        {
          en: 'Kept components small so new formats — notes, snippets, summaries — can be added without redesigning.',
          id: 'Menjaga komponen tetap kecil agar format baru — catatan, potongan kode, ringkasan — bisa ditambah tanpa merancang ulang.',
        },
      ],
      takeaways: [
        {
          en: 'Writing is a debugging tool for understanding.',
          id: 'Menulis adalah alat debugging untuk pemahaman.',
        },
        {
          en: 'Good reading typography is mostly restraint.',
          id: 'Tipografi baca yang baik sebagian besar adalah soal menahan diri.',
        },
        {
          en: 'A blog is a product: navigation and pacing matter as much as the posts.',
          id: 'Blog adalah produk: navigasi dan ritme sama pentingnya dengan isinya.',
        },
      ],
    },
  },
  {
    number: '03',
    catalog: 'MSN-03',
    slug: 'portfolio-lab',
    title: {
      en: 'Personal Web Portfolio (v1 / Lab)',
      id: 'Portofolio Web Pribadi (v1 / Lab)',
    },
    context: {
      en: 'Personal lab · origin of this site',
      id: 'Lab pribadi · asal situs ini',
    },
    categories: ['frontend', 'uiux'],
    role: {
      en: 'UI/UX Designer & Frontend Developer',
      id: 'Desainer UI/UX & Frontend Developer',
    },
    stack: ['React JS', 'Tailwind CSS', 'UI/UX Design', 'AI Prompting'],
    type: { en: 'Personal lab', id: 'Lab pribadi' },
    status: { en: 'Evolving', id: 'Terus berkembang' },
    image: '/assets/images/mission-portfolio-lab.svg',
    imageAlt: {
      en: 'Abstract monochrome composition of overlapping interface frames and orbital rings.',
      id: 'Komposisi monokrom abstrak berisi bingkai antarmuka bertumpuk dan cincin orbit.',
    },
    description: {
      en: 'The first version of my personal web space — a lab for layout, typography, and motion experiments that later feed into larger builds. It is the seed of the site you are reading.',
      id: 'Versi pertama ruang web pribadi saya — laboratorium eksperimen tata letak, tipografi, dan gerak yang kemudian menjadi bahan bakar karya yang lebih besar. Situs yang sedang kamu baca ini adalah benihnya.',
    },
    demoUrl: null,
    repoUrl: null,
    caseStudy: {
      problem: {
        en: 'A portfolio is the easiest place to hide. I wanted v1 to be a working lab — a place to test how type, grids, and motion feel in a real build instead of only in mockups.',
        id: 'Portofolio adalah tempat paling mudah untuk bersembunyi. Saya ingin v1 menjadi lab yang bekerja — tempat menguji bagaimana tipografi, kisi, dan gerak terasa di build nyata, bukan hanya di mockup.',
      },
      approach: [
        {
          en: 'Started from wireframes and a small set of type rules before touching visual polish.',
          id: 'Memulai dari wireframe dan sedikit aturan tipografi sebelum menyentuh polesan visual.',
        },
        {
          en: 'Used AI prompting to explore directions and prototype faster, then made the design decisions by hand.',
          id: 'Memakai AI prompting untuk menjelajah arah dan membuat prototipe lebih cepat, lalu mengambil keputusan desain dengan tangan sendiri.',
        },
        {
          en: 'Implemented the layout in React JS and Tailwind CSS, refactoring sections as the system became clearer.',
          id: 'Mengimplementasikan tata letak dengan React JS dan Tailwind CSS, merefaktor bagian demi bagian seiring sistemnya makin jelas.',
        },
      ],
      takeaways: [
        {
          en: 'Constraints — one palette, few fonts — make a design feel intentional.',
          id: 'Batasan — satu palet, sedikit font — membuat desain terasa disengaja.',
        },
        {
          en: 'Prototype quickly, but decide slowly.',
          id: 'Buat prototipe dengan cepat, tetapi ambil keputusan dengan tenang.',
        },
        {
          en: 'Iterating in the browser teaches things static mockups can’t.',
          id: 'Iterasi di browser mengajarkan hal yang tidak bisa diberikan mockup statis.',
        },
      ],
    },
  },
];

export type { Lang } from './content';

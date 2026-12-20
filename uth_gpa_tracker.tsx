import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  LayoutDashboard,
  BookOpen,
  Calculator,
  Target,
  Settings,
  Plus,
  Trash2,
  Edit3,
  CheckCircle2,
  AlertTriangle,
  TrendingUp,
  Award,
  GraduationCap,
  Download,
  Upload,
  RotateCcw,
  X,
  Save,
  ChevronRight,
  Info,
  Sparkles,
  FileJson,
  Check,
  RefreshCw,
  BookMarked,
  SlidersHorizontal
} from 'lucide-react';
import {
  ResponsiveContainer,
  ComposedChart,
  Line,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceLine,
  BarChart,
  Cell
} from 'recharts';

// ============================================================================
// 1. HẰNG SỐ & QUY CHẾ TÍNH ĐIỂM CHUẨN UTH (QĐ 750/QĐ-ĐHGTVT & TT 08/2021)
// ============================================================================

const STORAGE_KEY = 'uth_gpa_tracker_data_v1';

const UTH_GRADE_SCALE = [
  { letter: 'A', min10: 8.5, max10: 10.0, gpa4: 4.0, rank: 'Giỏi', pass: true, color: '#059669', bg: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
  { letter: 'B+', min10: 8.0, max10: 8.4, gpa4: 3.5, rank: 'Khá', pass: true, color: '#00838F', bg: 'bg-teal-50 text-teal-800 border-teal-200' },
  { letter: 'B', min10: 7.0, max10: 7.9, gpa4: 3.0, rank: 'Khá', pass: true, color: '#0284C7', bg: 'bg-sky-50 text-sky-700 border-sky-200' },
  { letter: 'C+', min10: 6.5, max10: 6.9, gpa4: 2.5, rank: 'Trung bình', pass: true, color: '#D97706', bg: 'bg-amber-50 text-amber-700 border-amber-200' },
  { letter: 'C', min10: 5.5, max10: 6.4, gpa4: 2.0, rank: 'Trung bình', pass: true, color: '#EA580C', bg: 'bg-orange-50 text-orange-700 border-orange-200' },
  { letter: 'D+', min10: 5.0, max10: 5.4, gpa4: 1.5, rank: 'Trung bình yếu', pass: true, color: '#DC2626', bg: 'bg-rose-50 text-rose-700 border-rose-200' },
  { letter: 'D', min10: 4.0, max10: 4.9, gpa4: 1.0, rank: 'Trung bình yếu', pass: true, color: '#B91C1C', bg: 'bg-red-50 text-red-700 border-red-200' },
  { letter: 'F', min10: 0.0, max10: 3.9, gpa4: 0.0, rank: 'Không đạt', pass: false, color: '#991B1B', bg: 'bg-red-100 text-red-900 border-red-300' }
];

const WEIGHT_PRESETS = [
  {
    id: '10-40-50',
    label: '10% CC - 40% QT - 50% KTHP',
    group: 'Chuẩn K26 (50/50)',
    desc: 'Phổ biến nhất ở UTH K26 (Kinh tế, CNTT, Logistics, Chuyên ngành)',
    components: [
      { name: 'Chuyên cần', weight: 10, score: '' },
      { name: 'Quá trình', weight: 40, score: '' },
      { name: 'Kết thúc học phần', weight: 50, score: '', isFinal: true }
    ]
  },
  {
    id: '20-30-50',
    label: '20% CC - 30% QT - 50% KTHP',
    group: 'K26 (50/50)',
    desc: 'Nhóm môn chú trọng điểm danh & thảo luận lớp',
    components: [
      { name: 'Chuyên cần', weight: 20, score: '' },
      { name: 'Quá trình', weight: 30, score: '' },
      { name: 'Kết thúc học phần', weight: 50, score: '', isFinal: true }
    ]
  },
  {
    id: '20-40-40',
    label: '20% CC - 40% QT - 40% KTHP',
    group: 'K26 Đổi mới (60/40)',
    desc: 'Nhóm môn đánh giá quá trình 60% (E-learning, đồ án, bài tập lớn)',
    components: [
      { name: 'Chuyên cần', weight: 20, score: '' },
      { name: 'Quá trình', weight: 40, score: '' },
      { name: 'Kết thúc học phần', weight: 40, score: '', isFinal: true }
    ]
  },
  {
    id: '10-50-40',
    label: '10% CC - 50% QT - 40% KTHP',
    group: 'K26 Thực hành (60/40)',
    desc: 'Nhóm môn thực hành, thí nghiệm, bài tập nhóm nhiều',
    components: [
      { name: 'Chuyên cần', weight: 10, score: '' },
      { name: 'Quá trình', weight: 50, score: '' },
      { name: 'Kết thúc học phần', weight: 40, score: '', isFinal: true }
    ]
  },
  {
    id: '10-30-60',
    label: '10% CC - 30% QT - 60% KTHP',
    group: 'Đại cương (40/60)',
    desc: 'Nhóm môn đại cương (Toán, Vật lý, Chính trị)',
    components: [
      { name: 'Chuyên cần', weight: 10, score: '' },
      { name: 'Quá trình', weight: 30, score: '' },
      { name: 'Kết thúc học phần', weight: 60, score: '', isFinal: true }
    ]
  },
  {
    id: '10-20-70',
    label: '10% CC - 20% QT - 70% KTHP',
    group: 'Lý thuyết (30/70)',
    desc: 'Một số học phần lý thuyết nặng thi cuối kỳ',
    components: [
      { name: 'Chuyên cần', weight: 10, score: '' },
      { name: 'Quá trình', weight: 20, score: '' },
      { name: 'Kết thúc học phần', weight: 70, score: '', isFinal: true }
    ]
  }
];

// Làm tròn chuẩn UTH
const round1 = (num) => Math.round((Number(num) + Number.EPSILON) * 10) / 10;
const round2 = (num) => Math.round((Number(num) + Number.EPSILON) * 100) / 100;

// Quy đổi điểm hệ 10 sang điểm chữ & hệ 4 chuẩn UTH
const convertScore10 = (rawScore) => {
  if (rawScore === null || rawScore === undefined || rawScore === '' || isNaN(Number(rawScore))) {
    return null;
  }
  const score10 = round1(Math.max(0, Math.min(10, Number(rawScore))));
  for (const item of UTH_GRADE_SCALE) {
    if (score10 >= item.min10 && score10 <= item.max10) {
      return { score10, ...item };
    }
  }
  return { score10, ...UTH_GRADE_SCALE[UTH_GRADE_SCALE.length - 1] };
};

// Xếp loại học lực theo GPA hệ 4
const getAcademicRank = (gpa4) => {
  if (gpa4 >= 3.6) return { label: 'Xuất sắc', color: 'text-emerald-700 bg-emerald-100 border-emerald-200' };
  if (gpa4 >= 3.2) return { label: 'Giỏi', color: 'text-teal-800 bg-teal-100 border-teal-200' };
  if (gpa4 >= 2.5) return { label: 'Khá', color: 'text-sky-700 bg-sky-100 border-sky-200' };
  if (gpa4 >= 2.0) return { label: 'Trung bình', color: 'text-amber-700 bg-amber-100 border-amber-200' };
  if (gpa4 >= 1.0) return { label: 'Yếu', color: 'text-orange-700 bg-orange-100 border-orange-200' };
  return { label: 'Kém', color: 'text-red-700 bg-red-100 border-red-200' };
};

// Xác định năm học theo tín chỉ tích lũy
const getStudentYear = (earnedCredits, totalCredits) => {
  if (!totalCredits || totalCredits <= 0) return 'Năm 1';
  const ratio = earnedCredits / totalCredits;
  if (ratio < 0.25) return 'Năm 1';
  if (ratio < 0.5) return 'Năm 2';
  if (ratio < 0.75) return 'Năm 3';
  return 'Năm 4+';
};

// Tính điểm hệ 10 từ danh sách thành phần
const calcScoreFromComponents = (components) => {
  if (!components || components.length === 0) return null;
  let totalWeight = 0;
  let weightedSum = 0;
  for (const c of components) {
    const w = Number(c.weight);
    const s = c.score === '' || c.score === null || c.score === undefined ? NaN : Number(c.score);
    if (isNaN(w) || isNaN(s)) return null;
    totalWeight += w;
    weightedSum += s * (w / 100);
  }
  if (Math.round(totalWeight) !== 100) return null;
  return round1(weightedSum);
};

// ============================================================================
// 2. DỮ LIỆU MẪU SINH VIÊN UTH
// ============================================================================

const createSampleData = () => ({
  profile: {
    name: 'Nguyễn Minh Quân (K26)',
    major: 'Công nghệ thông tin / Kinh tế vận tải',
    totalCredits: 120,
    targetGpa: 3.2
  },
  semesters: [
    { id: 'sem-1', name: 'HK1 2026-2027' },
    { id: 'sem-2', name: 'HK2 2026-2027' },
    { id: 'sem-3', name: 'HK1 2027-2028' }
  ],
  courses: [
    {
      id: 'c-1',
      semesterId: 'sem-1',
      code: '0101000801',
      name: 'Giải tích 1',
      credits: 3,
      excludeFromGpa: false,
      inProgress: false,
      mode: 'components',
      components: [
        { name: 'Quá trình', weight: 40, score: 8.0 },
        { name: 'Cuối kỳ', weight: 60, score: 7.5, isFinal: true }
      ],
      score10: 7.7
    },
    {
      id: 'c-2',
      semesterId: 'sem-1',
      code: '0101121001',
      name: 'Nhập môn Công nghệ thông tin',
      credits: 3,
      excludeFromGpa: false,
      inProgress: false,
      mode: 'components',
      components: [
        { name: 'Quá trình', weight: 50, score: 9.0 },
        { name: 'Cuối kỳ', weight: 50, score: 8.5, isFinal: true }
      ],
      score10: 8.8
    },
    {
      id: 'c-3',
      semesterId: 'sem-1',
      code: '0101005001',
      name: 'Triết học Mác - Lênin',
      credits: 3,
      excludeFromGpa: false,
      inProgress: false,
      mode: 'components',
      components: [
        { name: 'Quá trình', weight: 40, score: 7.0 },
        { name: 'Cuối kỳ', weight: 60, score: 6.2, isFinal: true }
      ],
      score10: 6.5
    },
    {
      id: 'c-4',
      semesterId: 'sem-1',
      code: '0101000805',
      name: 'Vật lý đại cương',
      credits: 3,
      excludeFromGpa: false,
      inProgress: false,
      mode: 'quick',
      components: [],
      score10: 5.6
    },
    {
      id: 'c-5',
      semesterId: 'sem-1',
      code: '0101006001',
      name: 'Giáo dục thể chất 1',
      credits: 1,
      excludeFromGpa: true,
      inProgress: false,
      mode: 'quick',
      components: [],
      score10: 8.0
    },
    {
      id: 'c-6',
      semesterId: 'sem-2',
      code: '0101121005',
      name: 'Lập trình C++',
      credits: 3,
      excludeFromGpa: false,
      inProgress: false,
      mode: 'components',
      components: [
        { name: 'Chuyên cần', weight: 20, score: 9.5 },
        { name: 'Giữa kỳ', weight: 30, score: 8.5 },
        { name: 'Cuối kỳ', weight: 50, score: 8.5, isFinal: true }
      ],
      score10: 8.7
    },
    {
      id: 'c-7',
      semesterId: 'sem-2',
      code: '0101000802',
      name: 'Đại số tuyến tính',
      credits: 3,
      excludeFromGpa: false,
      inProgress: false,
      mode: 'components',
      components: [
        { name: 'Quá trình', weight: 40, score: 8.5 },
        { name: 'Cuối kỳ', weight: 60, score: 8.0, isFinal: true }
      ],
      score10: 8.2
    },
    {
      id: 'c-8',
      semesterId: 'sem-2',
      code: '0101121008',
      name: 'Kinh tế chính trị Mác - Lênin',
      credits: 2,
      excludeFromGpa: false,
      inProgress: false,
      mode: 'quick',
      components: [],
      score10: 7.4
    },
    {
      id: 'c-9',
      semesterId: 'sem-2',
      code: '0101122001',
      name: 'Nhập môn Logistics & Chuỗi cung ứng',
      credits: 3,
      excludeFromGpa: false,
      inProgress: false,
      mode: 'quick',
      components: [],
      score10: 8.6
    },
    {
      id: 'c-10',
      semesterId: 'sem-3',
      code: '0101121012',
      name: 'Cấu trúc dữ liệu & Giải thuật',
      credits: 3,
      excludeFromGpa: false,
      inProgress: true,
      mode: 'components',
      components: [
        { name: 'Quá trình', weight: 40, score: 8.5 },
        { name: 'Cuối kỳ', weight: 60, score: '', isFinal: true }
      ],
      score10: null
    }
  ]
});

const createEmptyData = () => ({
  profile: {
    name: 'Sinh viên UTH (K26)',
    major: 'Chưa cập nhật ngành học',
    totalCredits: 120,
    targetGpa: 3.2
  },
  semesters: [{ id: 'sem-1', name: 'HK1 2026-2027' }],
  courses: []
});

// ============================================================================
// 3. COMPONENT CHÍNH: UTH GPA TRACKER
// ============================================================================

export default function App() {
  // State chính lưu trong localStorage
  const [data, setData] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && parsed.profile && Array.isArray(parsed.semesters) && Array.isArray(parsed.courses)) {
          return {
            ...parsed,
            profile: {
              ...parsed.profile,
              totalCredits: parsed.profile.totalCredits === 150 ? 120 : parsed.profile.totalCredits
            }
          };
        }
      }
    } catch (e) {
      console.error('Lỗi đọc localStorage:', e);
    }
    return createSampleData();
  });

  const [activeTab, setActiveTab] = useState('dashboard'); // dashboard | courses | calculator | planner
  const [selectedSemesterFilter, setSelectedSemesterFilter] = useState('all');

  // Modals
  const [courseModalOpen, setCourseModalOpen] = useState(false);
  const [editingCourse, setEditingCourse] = useState(null);
  const [settingsModalOpen, setSettingsModalOpen] = useState(false);
  const [scaleModalOpen, setScaleModalOpen] = useState(false);
  const [confirmDialog, setConfirmDialog] = useState(null);

  // Toast notification
  const [toast, setToast] = useState(null);
  const showToast = (message, type = 'success') => {
    setToast({ message, type, id: Date.now() });
    setTimeout(() => {
      setToast((prev) => (prev && Date.now() - prev.id >= 2900 ? null : prev));
    }, 3000);
  };

  // Lưu tự động vào localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch (e) {
      console.error('Lỗi lưu localStorage:', e);
    }
  }, [data]);

  // ==========================================================================
  // TÍNH TOÁN THỐNG KÊ TỔNG HỢP (MEMOIZED)
  // ==========================================================================
  const stats = useMemo(() => {
    let gpaCredits = 0;
    let totalWeighted4 = 0;
    let totalWeighted10 = 0;
    let earnedCredits = 0;
    let completedCount = 0;
    let passedCount = 0;
    let failedCount = 0;
    let inProgressCount = 0;

    const gradeDistMap = {};
    UTH_GRADE_SCALE.forEach((g) => {
      gradeDistMap[g.letter] = { letter: g.letter, count: 0, color: g.color };
    });

    const semesterStatsMap = {};
    data.semesters.forEach((sem) => {
      semesterStatsMap[sem.id] = {
        id: sem.id,
        name: sem.name,
        totalCredits: 0,
        gpaCredits: 0,
        weighted4: 0,
        weighted10: 0,
        courseCount: 0,
        gpa4: 0,
        avg10: 0
      };
    });

    data.courses.forEach((course) => {
      const semStat = semesterStatsMap[course.semesterId];
      if (semStat) semStat.courseCount += 1;

      if (course.inProgress || course.score10 === null || course.score10 === undefined || course.score10 === '') {
        inProgressCount += 1;
        return;
      }

      const conv = convertScore10(course.score10);
      if (!conv) return;

      completedCount += 1;
      if (conv.pass) passedCount += 1;
      else failedCount += 1;

      if (semStat) {
        semStat.totalCredits += Number(course.credits);
      }

      if (!course.excludeFromGpa) {
        const cr = Number(course.credits);
        gpaCredits += cr;
        totalWeighted4 += conv.gpa4 * cr;
        totalWeighted10 += conv.score10 * cr;

        if (conv.pass) {
          earnedCredits += cr;
        }

        if (gradeDistMap[conv.letter]) {
          gradeDistMap[conv.letter].count += 1;
        }

        if (semStat) {
          semStat.gpaCredits += cr;
          semStat.weighted4 += conv.gpa4 * cr;
          semStat.weighted10 += conv.score10 * cr;
        }
      }
    });

    const cpa4 = gpaCredits > 0 ? round2(totalWeighted4 / gpaCredits) : 0;
    const avg10 = gpaCredits > 0 ? round2(totalWeighted10 / gpaCredits) : 0;

    const semesterSummaries = data.semesters.map((sem) => {
      const s = semesterStatsMap[sem.id];
      const gpa4 = s.gpaCredits > 0 ? round2(s.weighted4 / s.gpaCredits) : 0;
      const avg10Sem = s.gpaCredits > 0 ? round2(s.weighted10 / s.gpaCredits) : 0;
      return {
        ...s,
        gpa4,
        avg10: avg10Sem,
        rank: s.gpaCredits > 0 ? getAcademicRank(gpa4) : { label: 'Chưa có điểm', color: 'text-slate-500 bg-slate-100 border-slate-200' }
      };
    });

    const gradeDistribution = UTH_GRADE_SCALE.map((g) => gradeDistMap[g.letter]);

    return {
      cpa4,
      avg10,
      gpaCredits,
      earnedCredits,
      completedCount,
      passedCount,
      failedCount,
      inProgressCount,
      totalCourses: data.courses.length,
      rank: gpaCredits > 0 ? getAcademicRank(cpa4) : { label: 'Chưa xếp loại', color: 'text-slate-600 bg-slate-100 border-slate-200' },
      studentYear: getStudentYear(earnedCredits, data.profile.totalCredits),
      semesterSummaries,
      gradeDistribution
    };
  }, [data]);

  // ==========================================================================
  // CÁC HÀM THAO TÁC DỮ LIỆU
  // ==========================================================================
  const handleSaveCourse = (courseObj) => {
    setData((prev) => {
      const exists = prev.courses.some((c) => c.id === courseObj.id);
      const updatedCourses = exists
        ? prev.courses.map((c) => (c.id === courseObj.id ? courseObj : c))
        : [...prev.courses, courseObj];
      return { ...prev, courses: updatedCourses };
    });
    setCourseModalOpen(false);
    setEditingCourse(null);
    showToast(editingCourse ? 'Đã cập nhật học phần!' : 'Đã thêm học phần mới!');
  };

  const handleDeleteCourse = (courseId) => {
    setConfirmDialog({
      title: 'Xóa học phần',
      message: 'Bạn có chắc chắn muốn xóa học phần này khỏi bảng điểm?',
      onConfirm: () => {
        setData((prev) => ({
          ...prev,
          courses: prev.courses.filter((c) => c.id !== courseId)
        }));
        setConfirmDialog(null);
        showToast('Đã xóa học phần.');
      }
    });
  };

  const handleAddSemester = (name) => {
    const trimmed = name.trim();
    if (!trimmed) return;
    const newSem = { id: `sem-${Date.now()}`, name: trimmed };
    setData((prev) => ({ ...prev, semesters: [...prev.semesters, newSem] }));
    showToast(`Đã thêm học kỳ "${trimmed}"`);
  };

  const handleRenameSemester = (semId, newName) => {
    const trimmed = newName.trim();
    if (!trimmed) return;
    setData((prev) => ({
      ...prev,
      semesters: prev.semesters.map((s) => (s.id === semId ? { ...s, name: trimmed } : s))
    }));
    showToast('Đã đổi tên học kỳ!');
  };

  const handleDeleteSemester = (semId) => {
    if (data.semesters.length <= 1) {
      showToast('Cần giữ lại ít nhất 1 học kỳ!', 'error');
      return;
    }
    setConfirmDialog({
      title: 'Xóa học kỳ',
      message: 'Toàn bộ học phần thuộc học kỳ này cũng sẽ bị xóa. Bạn có chắc chắn muốn tiếp tục?',
      onConfirm: () => {
        setData((prev) => ({
          ...prev,
          semesters: prev.semesters.filter((s) => s.id !== semId),
          courses: prev.courses.filter((c) => c.semesterId !== semId)
        }));
        if (selectedSemesterFilter === semId) setSelectedSemesterFilter('all');
        setConfirmDialog(null);
        showToast('Đã xóa học kỳ.');
      }
    });
  };

  const handleUpdateProfile = (updates) => {
    setData((prev) => ({
      ...prev,
      profile: { ...prev.profile, ...updates }
    }));
  };

  // ==========================================================================
  // DANH SÁCH TAB ĐIỀU HƯỚNG
  // ==========================================================================
  const navItems = [
    { id: 'calculator', label: 'Tính điểm học phần', icon: Calculator },
    { id: 'dashboard', label: 'Tổng quan', icon: LayoutDashboard },
    { id: 'courses', label: 'Bảng điểm', icon: BookOpen },
    { id: 'planner', label: 'Mục tiêu GPA', icon: Target }
  ];

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-800 flex flex-col md:flex-row font-sans">
      {/* ==================== SIDEBAR DESKTOP ==================== */}
      <aside className="hidden md:flex md:flex-col md:w-64 lg:w-72 bg-[#0F2942] text-white shrink-0 sticky top-0 h-screen shadow-xl z-20">
        {/* Logo UTH */}
        <div className="p-6 border-b border-white/10">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-[#00A8B5] to-[#00838F] flex items-center justify-center shadow-lg shadow-teal-900/40 shrink-0">
              <GraduationCap className="w-6 h-6 text-white" />
            </div>
            <div className="min-w-0">
              <h1 className="font-bold text-lg tracking-tight leading-tight text-white">UTH GPA Tracker</h1>
              <p className="text-xs text-teal-300/90 truncate">Chuẩn Quy chế ĐHGTVT TP.HCM</p>
            </div>
          </div>
        </div>

        {/* Thông tin sinh viên ngắn */}
        <div className="px-5 py-4 bg-white/5 border-b border-white/10">
          <div className="flex items-center justify-between gap-2">
            <div className="min-w-0">
              <p className="text-sm font-semibold text-white truncate">{data.profile.name}</p>
              <p className="text-xs text-slate-300 truncate">{data.profile.major}</p>
            </div>
            <span className="px-2 py-0.5 text-[11px] font-semibold rounded-full bg-[#00838F] text-white shrink-0">
              {stats.studentYear}
            </span>
          </div>
        </div>

        {/* Menu điều hướng */}
        <nav className="flex-1 p-4 space-y-1.5 overflow-y-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all ${
                  active
                    ? 'bg-[#00838F] text-white shadow-md shadow-teal-950/30'
                    : 'text-slate-300 hover:bg-white/10 hover:text-white'
                }`}
              >
                <Icon className="w-5 h-5 shrink-0" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Footer Sidebar */}
        <div className="p-4 border-t border-white/10 space-y-2">
          <button
            onClick={() => setScaleModalOpen(true)}
            className="w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-xs font-medium text-teal-200 hover:bg-white/10 transition-colors"
          >
            <BookMarked className="w-4 h-4" />
            <span>Bảng quy đổi điểm UTH</span>
          </button>
          <button
            onClick={() => setSettingsModalOpen(true)}
            className="w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-xs font-medium text-slate-300 hover:bg-white/10 transition-colors"
          >
            <Settings className="w-4 h-4" />
            <span>Cài đặt & Sao lưu dữ liệu</span>
          </button>
        </div>
      </aside>

      {/* ==================== HEADER MOBILE ==================== */}
      <header className="md:hidden sticky top-0 z-30 bg-[#0F2942] text-white px-4 py-3 flex items-center justify-between shadow-md">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-lg bg-[#00838F] flex items-center justify-center">
            <GraduationCap className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="font-bold text-base leading-tight">UTH GPA Tracker</h1>
            <p className="text-[11px] text-teal-300">{stats.studentYear} • CPA {stats.cpa4.toFixed(2)}</p>
          </div>
        </div>
        <div className="flex items-center gap-1.5">
          <button
            onClick={() => setScaleModalOpen(true)}
            className="p-2 rounded-lg bg-white/10 text-teal-200 hover:bg-white/20"
            title="Bảng quy đổi UTH"
          >
            <BookMarked className="w-4 h-4" />
          </button>
          <button
            onClick={() => setSettingsModalOpen(true)}
            className="p-2 rounded-lg bg-white/10 text-slate-200 hover:bg-white/20"
            title="Cài đặt & Sao lưu"
          >
            <Settings className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* ==================== MAIN CONTENT ==================== */}
      <main className="flex-1 min-w-0 pb-24 md:pb-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          {activeTab === 'dashboard' && (
            <DashboardView
              data={data}
              stats={stats}
              onUpdateProfile={handleUpdateProfile}
              onGoToTab={setActiveTab}
              onOpenAddCourse={() => {
                setEditingCourse(null);
                setCourseModalOpen(true);
              }}
            />
          )}

          {activeTab === 'courses' && (
            <CoursesView
              data={data}
              stats={stats}
              selectedSemesterFilter={selectedSemesterFilter}
              setSelectedSemesterFilter={setSelectedSemesterFilter}
              onOpenAddCourse={() => {
                setEditingCourse(null);
                setCourseModalOpen(true);
              }}
              onEditCourse={(course) => {
                setEditingCourse(course);
                setCourseModalOpen(true);
              }}
              onDeleteCourse={handleDeleteCourse}
              onAddSemester={handleAddSemester}
              onRenameSemester={handleRenameSemester}
              onDeleteSemester={handleDeleteSemester}
            />
          )}

          {activeTab === 'calculator' && (
            <CalculatorView
              semesters={data.semesters}
              stats={stats}
              onSaveToTranscript={(newCourse) => {
                handleSaveCourse(newCourse);
                setActiveTab('courses');
              }}
              showToast={showToast}
            />
          )}

          {activeTab === 'planner' && (
            <PlannerView
              data={data}
              stats={stats}
              onUpdateProfile={handleUpdateProfile}
            />
          )}
        </div>
      </main>

      {/* ==================== BOTTOM TAB BAR MOBILE ==================== */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-slate-200 z-30 px-2 py-1.5 shadow-[0_-4px_12px_rgba(0,0,0,0.05)]">
        <div className="grid grid-cols-4 gap-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`flex flex-col items-center justify-center py-1.5 rounded-xl transition-colors ${
                  active ? 'text-[#00838F] bg-teal-50/80 font-semibold' : 'text-slate-500'
                }`}
              >
                <Icon className="w-5 h-5 mb-0.5" />
                <span className="text-[11px] leading-tight truncate max-w-full px-1">{item.label}</span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* ==================== MODALS ==================== */}
      {courseModalOpen && (
        <CourseModal
          semesters={data.semesters}
          defaultSemesterId={
            selectedSemesterFilter !== 'all'
              ? selectedSemesterFilter
              : data.semesters[data.semesters.length - 1]?.id || ''
          }
          course={editingCourse}
          onClose={() => {
            setCourseModalOpen(false);
            setEditingCourse(null);
          }}
          onSave={handleSaveCourse}
        />
      )}

      {settingsModalOpen && (
        <SettingsModal
          data={data}
          onClose={() => setSettingsModalOpen(false)}
          onUpdateProfile={handleUpdateProfile}
          onResetEmpty={() => {
            setConfirmDialog({
              title: 'Xóa toàn bộ dữ liệu?',
              message: 'Tất cả học kỳ và bảng điểm hiện tại sẽ bị xóa để bắt đầu trống. Bạn chắc chắn chứ?',
              onConfirm: () => {
                setData(createEmptyData());
                setConfirmDialog(null);
                setSettingsModalOpen(false);
                showToast('Đã xóa dữ liệu và bắt đầu mới!');
              }
            });
          }}
          onLoadSample={() => {
            setConfirmDialog({
              title: 'Nạp lại dữ liệu mẫu UTH?',
              message: 'Dữ liệu hiện tại sẽ được thay thế bằng bộ dữ liệu mẫu của sinh viên UTH.',
              onConfirm: () => {
                setData(createSampleData());
                setConfirmDialog(null);
                setSettingsModalOpen(false);
                showToast('Đã nạp lại dữ liệu mẫu!');
              }
            });
          }}
          onImportData={(imported) => {
            setData(imported);
            setSettingsModalOpen(false);
            showToast('Đã nhập dữ liệu JSON thành công!');
          }}
          showToast={showToast}
        />
      )}

      {scaleModalOpen && <GradeScaleModal onClose={() => setScaleModalOpen(false)} />}

      {confirmDialog && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-100">
            <div className="flex items-start gap-3 mb-4">
              <div className="w-10 h-10 rounded-full bg-red-100 text-red-600 flex items-center justify-center shrink-0">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-slate-900">{confirmDialog.title}</h3>
                <p className="text-sm text-slate-600 mt-1">{confirmDialog.message}</p>
              </div>
            </div>
            <div className="flex justify-end gap-2.5 mt-6">
              <button
                onClick={() => setConfirmDialog(null)}
                className="px-4 py-2 rounded-xl text-sm font-medium text-slate-600 hover:bg-slate-100 transition-colors"
              >
                Hủy bỏ
              </button>
              <button
                onClick={confirmDialog.onConfirm}
                className="px-4 py-2 rounded-xl text-sm font-semibold bg-red-600 text-white hover:bg-red-700 transition-colors"
              >
                Xác nhận
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ==================== TOAST ==================== */}
      {toast && (
        <div className="fixed top-4 right-4 z-50 animate-bounce-in">
          <div
            className={`flex items-center gap-2.5 px-4 py-3 rounded-xl shadow-lg border text-sm font-medium ${
              toast.type === 'error'
                ? 'bg-red-50 text-red-800 border-red-200'
                : 'bg-[#0F2942] text-white border-teal-700'
            }`}
          >
            {toast.type === 'error' ? (
              <AlertTriangle className="w-4 h-4 text-red-600 shrink-0" />
            ) : (
              <CheckCircle2 className="w-4 h-4 text-teal-400 shrink-0" />
            )}
            <span>{toast.message}</span>
          </div>
        </div>
      )}
    </div>
  );
}

// ============================================================================
// 4. TAB 1: TỔNG QUAN & TIẾN TRÌNH HỌC TẬP (DASHBOARD)
// ============================================================================

function DashboardView({ data, stats, onUpdateProfile, onGoToTab, onOpenAddCourse }) {
  const [editingCredits, setEditingCredits] = useState(false);
  const [creditsInput, setCreditsInput] = useState(data.profile.totalCredits);

  const progressPct = Math.min(100, Math.round((stats.earnedCredits / Math.max(1, data.profile.totalCredits)) * 100));
  const gpaGap = round2(data.profile.targetGpa - stats.cpa4);

  const chartSemesters = stats.semesterSummaries.filter((s) => s.gpaCredits > 0);

  const saveTotalCredits = () => {
    const val = parseInt(creditsInput, 10);
    if (!isNaN(val) && val >= 30 && val <= 250) {
      onUpdateProfile({ totalCredits: val });
    } else {
      setCreditsInput(data.profile.totalCredits);
    }
    setEditingCredits(false);
  };

  return (
    <div className="space-y-6">
      {/* Header trang */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-[#0F2942]">Tổng quan & Tiến trình học tập</h2>
          <p className="text-sm text-slate-500 mt-0.5">
            Theo dõi GPA tích lũy, tiến độ tín chỉ và phân bố kết quả theo chuẩn UTH
          </p>
        </div>
        <button
          onClick={onOpenAddCourse}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#00838F] hover:bg-[#006D77] text-white text-sm font-semibold shadow-sm transition-all"
        >
          <Plus className="w-4 h-4" />
          <span>Thêm học phần</span>
        </button>
      </div>

      {/* 4 Thẻ KPI */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {/* KPI 1: GPA Tích lũy */}
        <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">GPA Tích lũy (Hệ 4)</span>
            <div className="w-9 h-9 rounded-xl bg-teal-50 text-[#00838F] flex items-center justify-center">
              <Award className="w-5 h-5" />
            </div>
          </div>
          <div className="flex items-baseline gap-2.5">
            <span className="text-3xl font-extrabold text-[#0F2942]">{stats.cpa4.toFixed(2)}</span>
            <span className={`px-2.5 py-0.5 text-xs font-semibold rounded-full border ${stats.rank.color}`}>
              {stats.rank.label}
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-2.5">
            Trung bình tích lũy hệ 10: <strong className="text-slate-700">{stats.avg10.toFixed(2)}</strong>
          </p>
        </div>

        {/* KPI 2: Tiến độ tín chỉ */}
        <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">Tiến độ tín chỉ</span>
            <span className="px-2.5 py-0.5 text-xs font-semibold rounded-full bg-[#0F2942] text-white">
              Sinh viên {stats.studentYear}
            </span>
          </div>
          <div className="flex items-baseline gap-1.5">
            <span className="text-3xl font-extrabold text-[#0F2942]">{stats.earnedCredits}</span>
            <span className="text-slate-400 font-medium">/</span>
            {editingCredits ? (
              <div className="inline-flex items-center gap-1">
                <input
                  type="number"
                  value={creditsInput}
                  onChange={(e) => setCreditsInput(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && saveTotalCredits()}
                  className="w-16 px-1.5 py-0.5 text-sm font-bold border border-[#00838F] rounded-lg focus:outline-none"
                  autoFocus
                />
                <button onClick={saveTotalCredits} className="p-1 text-emerald-600 hover:bg-emerald-50 rounded">
                  <Check className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <button
                onClick={() => {
                  setCreditsInput(data.profile.totalCredits);
                  setEditingCredits(true);
                }}
                className="text-lg font-bold text-slate-600 hover:text-[#00838F] inline-flex items-center gap-1 group"
                title="Bấm để chỉnh tổng tín chỉ CTĐT"
              >
                <span>{data.profile.totalCredits} TC</span>
                <Edit3 className="w-3.5 h-3.5 opacity-50 group-hover:opacity-100" />
              </button>
            )}
          </div>
          <div className="mt-3">
            <div className="flex justify-between text-xs text-slate-500 mb-1">
              <span>Hoàn thành CTĐT</span>
              <span className="font-semibold text-[#00838F]">{progressPct}%</span>
            </div>
            <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-[#00838F] to-[#00ACC1] rounded-full transition-all duration-500"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>
        </div>

        {/* KPI 3: Số môn hoàn thành */}
        <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">Học phần đã học</span>
            <div className="w-9 h-9 rounded-xl bg-sky-50 text-sky-600 flex items-center justify-center">
              <BookOpen className="w-5 h-5" />
            </div>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-extrabold text-[#0F2942]">{stats.passedCount}</span>
            <span className="text-sm text-slate-500">/ {stats.totalCourses} môn</span>
          </div>
          <div className="mt-2.5 flex flex-wrap items-center gap-2 text-xs">
            {stats.inProgressCount > 0 && (
              <span className="text-sky-700 bg-sky-50 px-2 py-0.5 rounded-md font-medium">
                {stats.inProgressCount} đang học
              </span>
            )}
            {stats.failedCount > 0 ? (
              <span className="text-red-700 bg-red-50 px-2 py-0.5 rounded-md font-semibold inline-flex items-center gap-1">
                <AlertTriangle className="w-3.5 h-3.5" />
                {stats.failedCount} môn F
              </span>
            ) : (
              <span className="text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md font-medium">
                Không có môn nợ
              </span>
            )}
          </div>
        </div>

        {/* KPI 4: Khoảng cách tới mục tiêu */}
        <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">Mục tiêu GPA</span>
            <div className="w-9 h-9 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
              <Target className="w-5 h-5" />
            </div>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-extrabold text-[#0F2942]">{data.profile.targetGpa.toFixed(2)}</span>
            <span className="text-xs font-semibold text-slate-500">({getAcademicRank(data.profile.targetGpa).label})</span>
          </div>
          <div className="mt-2.5 flex items-center justify-between text-xs">
            {gpaGap <= 0 ? (
              <span className="text-emerald-700 font-semibold flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5" /> Đã đạt mục tiêu! (+{Math.abs(gpaGap).toFixed(2)})
              </span>
            ) : (
              <span className="text-amber-700 font-medium">
                Còn thiếu <strong>+{gpaGap.toFixed(2)}</strong> điểm
              </span>
            )}
            <button
              onClick={() => onGoToTab('planner')}
              className="text-[#00838F] font-semibold hover:underline inline-flex items-center"
            >
              Lập kế hoạch <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Biểu đồ */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Biểu đồ tiến trình GPA qua các học kỳ */}
        <div className="lg:col-span-2 bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-bold text-[#0F2942] text-base">Biểu đồ tiến trình GPA qua các học kỳ</h3>
              <p className="text-xs text-slate-500">So sánh GPA từng kỳ (hệ 4) với mục tiêu {data.profile.targetGpa.toFixed(2)}</p>
            </div>
            <TrendingUp className="w-5 h-5 text-[#00838F]" />
          </div>
          {chartSemesters.length > 0 ? (
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart data={chartSemesters} margin={{ top: 15, right: 20, left: -15, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                  <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#475569' }} axisLine={false} tickLine={false} />
                  <YAxis domain={[0, 4]} ticks={[0, 1, 2, 2.5, 3.2, 3.6, 4]} tick={{ fontSize: 11, fill: '#64748B' }} axisLine={false} tickLine={false} />
                  <Tooltip
                    contentStyle={{ borderRadius: '12px', border: '1px solid #E2E8F0', boxShadow: '0 4px 12px rgba(0,0,0,0.08)' }}
                    formatter={(value, name) => [Number(value).toFixed(2), name === 'gpa4' ? 'GPA Học kỳ (Hệ 4)' : name]}
                  />
                  <ReferenceLine
                    y={data.profile.targetGpa}
                    stroke="#D97706"
                    strokeDasharray="5 5"
                    strokeWidth={2}
                    label={{ value: `Mục tiêu ${data.profile.targetGpa.toFixed(2)}`, position: 'insideTopRight', fill: '#B45309', fontSize: 11, fontWeight: 600 }}
                  />
                  <Bar dataKey="gpa4" barSize={36} fill="#00838F" radius={[8, 8, 0, 0]} fillOpacity={0.85} />
                  <Line type="monotone" dataKey="gpa4" stroke="#0F2942" strokeWidth={2.5} dot={{ r: 5, fill: '#0F2942', strokeWidth: 2, stroke: '#fff' }} />
                </ComposedChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="h-72 flex flex-col items-center justify-center text-slate-400 text-sm">
              <TrendingUp className="w-10 h-10 mb-2 opacity-30" />
              <p>Chưa có học kỳ nào có điểm để hiển thị biểu đồ.</p>
            </div>
          )}
        </div>

        {/* Biểu đồ phân bố điểm chữ */}
        <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs">
          <div className="mb-4">
            <h3 className="font-bold text-[#0F2942] text-base">Phân bố điểm chữ UTH</h3>
            <p className="text-xs text-slate-500">Số lượng học phần tính GPA theo từng mức điểm</p>
          </div>
          {stats.gpaCredits > 0 ? (
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={stats.gradeDistribution} layout="vertical" margin={{ top: 5, right: 20, left: -15, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" horizontal={false} />
                  <XAxis type="number" allowDecimals={false} tick={{ fontSize: 11, fill: '#64748B' }} axisLine={false} tickLine={false} />
                  <YAxis dataKey="letter" type="category" tick={{ fontSize: 12, fontWeight: 600, fill: '#0F2942' }} axisLine={false} tickLine={false} />
                  <Tooltip
                    contentStyle={{ borderRadius: '10px', border: '1px solid #E2E8F0' }}
                    formatter={(value) => [`${value} môn`, 'Số lượng']}
                  />
                  <Bar dataKey="count" radius={[0, 6, 6, 0]} barSize={18}>
                    {stats.gradeDistribution.map((entry, idx) => (
                      <Cell key={`cell-${idx}`} fill={entry.color} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="h-72 flex flex-col items-center justify-center text-slate-400 text-sm">
              <p>Chưa có dữ liệu điểm chữ.</p>
            </div>
          )}
        </div>
      </div>

      {/* Bảng tóm tắt các học kỳ */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
        <div className="p-5 border-b border-slate-100 flex items-center justify-between">
          <div>
            <h3 className="font-bold text-[#0F2942] text-base">Tóm tắt kết quả từng học kỳ</h3>
            <p className="text-xs text-slate-500">Chỉ tính các học phần đã có điểm và thuộc diện tính GPA</p>
          </div>
          <button
            onClick={() => onGoToTab('courses')}
            className="text-xs font-semibold text-[#00838F] hover:underline"
          >
            Xem bảng điểm chi tiết →
          </button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/80 text-xs font-semibold text-slate-500 uppercase tracking-wider border-b border-slate-100">
                <th className="py-3.5 px-5">Học kỳ</th>
                <th className="py-3.5 px-4 text-center">Số môn</th>
                <th className="py-3.5 px-4 text-center">TC tính GPA</th>
                <th className="py-3.5 px-4 text-center">GPA Hệ 4</th>
                <th className="py-3.5 px-4 text-center">TB Hệ 10</th>
                <th className="py-3.5 px-5 text-right">Xếp loại</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {stats.semesterSummaries.map((sem) => (
                <tr key={sem.id} className="hover:bg-slate-50/60 transition-colors">
                  <td className="py-3.5 px-5 font-semibold text-[#0F2942]">{sem.name}</td>
                  <td className="py-3.5 px-4 text-center text-slate-600">{sem.courseCount}</td>
                  <td className="py-3.5 px-4 text-center font-medium text-slate-700">{sem.gpaCredits} TC</td>
                  <td className="py-3.5 px-4 text-center font-bold text-[#00838F]">
                    {sem.gpaCredits > 0 ? sem.gpa4.toFixed(2) : '—'}
                  </td>
                  <td className="py-3.5 px-4 text-center text-slate-700">
                    {sem.gpaCredits > 0 ? sem.avg10.toFixed(2) : '—'}
                  </td>
                  <td className="py-3.5 px-5 text-right">
                    <span className={`inline-block px-2.5 py-0.5 text-xs font-semibold rounded-full border ${sem.rank.color}`}>
                      {sem.rank.label}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// 5. TAB 2: QUẢN LÝ HỌC KỲ & BẢNG ĐIỂM
// ============================================================================

function CoursesView({
  data,
  stats,
  selectedSemesterFilter,
  setSelectedSemesterFilter,
  onOpenAddCourse,
  onEditCourse,
  onDeleteCourse,
  onAddSemester,
  onRenameSemester,
  onDeleteSemester
}) {
  const [newSemName, setNewSemName] = useState('');
  const [addingSem, setAddingSem] = useState(false);
  const [renamingSemId, setRenamingSemId] = useState(null);
  const [renameText, setRenameText] = useState('');

  const displayedSemesters =
    selectedSemesterFilter === 'all'
      ? data.semesters
      : data.semesters.filter((s) => s.id === selectedSemesterFilter);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-[#0F2942]">Quản lý Học kỳ & Bảng điểm</h2>
          <p className="text-sm text-slate-500 mt-0.5">
            Nhập điểm chi tiết theo trọng số hoặc nhập nhanh điểm tổng kết hệ 10
          </p>
        </div>
        <button
          onClick={onOpenAddCourse}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#00838F] hover:bg-[#006D77] text-white text-sm font-semibold shadow-sm transition-all"
        >
          <Plus className="w-4 h-4" />
          <span>Thêm học phần mới</span>
        </button>
      </div>

      {/* Thanh lọc học kỳ + Thêm học kỳ */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-xs flex flex-wrap items-center gap-2">
        <button
          onClick={() => setSelectedSemesterFilter('all')}
          className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-all ${
            selectedSemesterFilter === 'all'
              ? 'bg-[#0F2942] text-white shadow-xs'
              : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
          }`}
        >
          Tất cả ({data.courses.length})
        </button>
        {data.semesters.map((sem) => {
          const count = data.courses.filter((c) => c.semesterId === sem.id).length;
          const active = selectedSemesterFilter === sem.id;
          return (
            <button
              key={sem.id}
              onClick={() => setSelectedSemesterFilter(sem.id)}
              className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-all ${
                active
                  ? 'bg-[#00838F] text-white shadow-xs'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {sem.name} ({count})
            </button>
          );
        })}

        {addingSem ? (
          <div className="flex items-center gap-1.5 ml-auto">
            <input
              type="text"
              placeholder="VD: HK2 2025-2026"
              value={newSemName}
              onChange={(e) => setNewSemName(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && newSemName.trim()) {
                  onAddSemester(newSemName);
                  setNewSemName('');
                  setAddingSem(false);
                }
              }}
              className="px-3 py-1.5 text-xs border border-[#00838F] rounded-lg focus:outline-none w-40"
              autoFocus
            />
            <button
              onClick={() => {
                if (newSemName.trim()) {
                  onAddSemester(newSemName);
                  setNewSemName('');
                  setAddingSem(false);
                }
              }}
              className="p-1.5 rounded-lg bg-[#00838F] text-white hover:bg-[#006D77]"
            >
              <Check className="w-4 h-4" />
            </button>
            <button
              onClick={() => setAddingSem(false)}
              className="p-1.5 rounded-lg bg-slate-100 text-slate-500 hover:bg-slate-200"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        ) : (
          <button
            onClick={() => setAddingSem(true)}
            className="ml-auto inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold text-[#00838F] bg-teal-50 hover:bg-teal-100 transition-colors"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Thêm học kỳ</span>
          </button>
        )}
      </div>

      {/* Danh sách học kỳ & Bảng điểm */}
      <div className="space-y-6">
        {displayedSemesters.map((sem) => {
          const semCourses = data.courses.filter((c) => c.semesterId === sem.id);
          const semSummary = stats.semesterSummaries.find((s) => s.id === sem.id);

          return (
            <div key={sem.id} className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
              {/* Header học kỳ */}
              <div className="px-5 py-4 bg-slate-50/90 border-b border-slate-200/70 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  {renamingSemId === sem.id ? (
                    <div className="flex items-center gap-1.5">
                      <input
                        type="text"
                        value={renameText}
                        onChange={(e) => setRenameText(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            onRenameSemester(sem.id, renameText);
                            setRenamingSemId(null);
                          }
                        }}
                        className="px-2.5 py-1 text-sm font-bold border border-[#00838F] rounded-lg focus:outline-none"
                        autoFocus
                      />
                      <button
                        onClick={() => {
                          onRenameSemester(sem.id, renameText);
                          setRenamingSemId(null);
                        }}
                        className="p-1 text-emerald-600 hover:bg-emerald-50 rounded"
                      >
                        <Check className="w-4 h-4" />
                      </button>
                      <button onClick={() => setRenamingSemId(null)} className="p-1 text-slate-400 hover:bg-slate-200 rounded">
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  ) : (
                    <>
                      <h3 className="font-bold text-[#0F2942] text-base">{sem.name}</h3>
                      <button
                        onClick={() => {
                          setRenamingSemId(sem.id);
                          setRenameText(sem.name);
                        }}
                        className="p-1 text-slate-400 hover:text-[#00838F] rounded transition-colors"
                        title="Đổi tên học kỳ"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => onDeleteSemester(sem.id)}
                        className="p-1 text-slate-400 hover:text-red-600 rounded transition-colors"
                        title="Xóa học kỳ"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </>
                  )}
                </div>

                <div className="flex items-center gap-3 text-xs">
                  <span className="text-slate-600">
                    Tín chỉ GPA: <strong className="text-slate-900">{semSummary?.gpaCredits || 0}</strong>
                  </span>
                  <span className="px-2.5 py-1 rounded-lg bg-teal-50 text-[#00838F] font-bold border border-teal-200/60">
                    GPA Kỳ: {semSummary && semSummary.gpaCredits > 0 ? semSummary.gpa4.toFixed(2) : '—'}
                  </span>
                </div>
              </div>

              {/* Bảng học phần */}
              {semCourses.length === 0 ? (
                <div className="p-8 text-center text-slate-400 text-sm">
                  Chưa có học phần nào trong học kỳ này. Bấm <strong>"Thêm học phần mới"</strong> để bắt đầu.
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 border-b border-slate-100 bg-white">
                        <th className="py-3 px-5">Học phần</th>
                        <th className="py-3 px-3 text-center">TC</th>
                        <th className="py-3 px-3 text-center">Hệ 10</th>
                        <th className="py-3 px-3 text-center">Điểm chữ</th>
                        <th className="py-3 px-3 text-center">Hệ 4</th>
                        <th className="py-3 px-5 text-right">Thao tác</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-sm">
                      {semCourses.map((course) => {
                        const conv = !course.inProgress ? convertScore10(course.score10) : null;
                        return (
                          <tr key={course.id} className="hover:bg-slate-50/70 transition-colors">
                            <td className="py-3.5 px-5">
                              <div className="font-semibold text-slate-800">{course.name}</div>
                              <div className="flex flex-wrap items-center gap-2 mt-1">
                                {course.code && (
                                  <span className="text-[11px] text-slate-400 font-mono">{course.code}</span>
                                )}
                                {course.excludeFromGpa && (
                                  <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 border border-slate-200">
                                    Không tính GPA
                                  </span>
                                )}
                                {course.inProgress && (
                                  <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-sky-50 text-sky-700 border border-sky-200">
                                    Đang học
                                  </span>
                                )}
                              </div>
                            </td>
                            <td className="py-3.5 px-3 text-center font-semibold text-slate-700">{course.credits}</td>
                            <td className="py-3.5 px-3 text-center font-bold text-slate-800">
                              {conv ? conv.score10.toFixed(1) : '—'}
                            </td>
                            <td className="py-3.5 px-3 text-center">
                              {conv ? (
                                <span className={`inline-block min-w-[2.5rem] px-2 py-0.5 text-xs font-bold rounded-lg border ${conv.bg}`}>
                                  {conv.letter}
                                </span>
                              ) : (
                                <span className="text-slate-400 text-xs">Chờ điểm</span>
                              )}
                            </td>
                            <td className="py-3.5 px-3 text-center font-semibold text-[#0F2942]">
                              {conv ? conv.gpa4.toFixed(1) : '—'}
                            </td>
                            <td className="py-3.5 px-5 text-right">
                              <div className="inline-flex items-center gap-1">
                                <button
                                  onClick={() => onEditCourse(course)}
                                  className="p-2 text-slate-500 hover:text-[#00838F] hover:bg-teal-50 rounded-lg transition-colors"
                                  title="Chỉnh sửa"
                                >
                                  <Edit3 className="w-4 h-4" />
                                </button>
                                <button
                                  onClick={() => onDeleteCourse(course.id)}
                                  className="p-2 text-slate-500 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                                  title="Xóa"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ============================================================================
// 6. TAB 3: TÍNH ĐIỂM KẾT THÚC HỌC PHẦN & DỰ BÁO ĐIỂM THI
// ============================================================================

function CalculatorView({ semesters, stats, onSaveToTranscript, showToast }) {
  // Chế độ: 'calculate' (Chế độ A: Nhập điểm & Tính kết quả cuối cùng) | 'forecast' (Chế độ B: Dự báo điểm thi cuối kỳ)
  const [calcMode, setCalcMode] = useState('calculate');

  // --- State cho Chế độ A: Mặc định chuẩn UTH K26 (10% CC - 40% QT - 50% KTHP) ---
  const [selectedPresetId, setSelectedPresetId] = useState('10-40-50');
  const [courseName, setCourseName] = useState('');
  const [credits, setCredits] = useState(3);
  const [semesterId, setSemesterId] = useState(semesters[semesters.length - 1]?.id || '');
  const [components, setComponents] = useState([
    { id: 1, name: 'Chuyên cần', weight: 10, score: '9.0', isFinal: false },
    { id: 2, name: 'Quá trình', weight: 40, score: '8.0', isFinal: false },
    { id: 3, name: 'Kết thúc học phần', weight: 50, score: '7.5', isFinal: true }
  ]);

  // --- State cho Chế độ B (Dự báo điểm Kết thúc học phần chuẩn K26: 10% CC / 40% QT / 50% KTHP) ---
  const [forecastCcWeight, setForecastCcWeight] = useState(10);
  const [forecastCcScore, setForecastCcScore] = useState('9.0');
  const [forecastQtWeight, setForecastQtWeight] = useState(40);
  const [forecastQtScore, setForecastQtScore] = useState('8.0');

  // Tính toán cho Chế độ A
  const totalWeight = components.reduce((sum, c) => sum + (Number(c.weight) || 0), 0);
  const isWeightValid = Math.round(totalWeight) === 100;

  const allScoresValid =
    isWeightValid &&
    components.length > 0 &&
    components.every((c) => c.score !== '' && !isNaN(Number(c.score)) && Number(c.score) >= 0 && Number(c.score) <= 10);

  const componentBreakdown = useMemo(() => {
    return components.map((c) => {
      const s = c.score === '' || isNaN(Number(c.score)) ? null : Number(c.score);
      const w = Number(c.weight) || 0;
      return {
        ...c,
        weightedScore: s !== null ? round2(s * (w / 100)) : null
      };
    });
  }, [components]);

  const rawTotalScore10 = useMemo(() => {
    if (!allScoresValid) return null;
    const sum = components.reduce((acc, c) => acc + Number(c.score) * (Number(c.weight) / 100), 0);
    return round2(sum);
  }, [allScoresValid, components]);

  const finalScore10 = useMemo(() => {
    if (rawTotalScore10 === null) return null;
    return round1(rawTotalScore10);
  }, [rawTotalScore10]);

  const finalConv = finalScore10 !== null ? convertScore10(finalScore10) : null;

  // Kiểm tra điểm kết thúc học phần quá thấp (cảnh báo)
  const finalComp = components.find((c) => c.isFinal) || components[components.length - 1];
  const finalExamLowWarning =
    finalComp && finalComp.score !== '' && !isNaN(Number(finalComp.score)) && Number(finalComp.score) < 3.0;

  // Phân tích tác động CPA khi thêm môn này
  const cpaImpact = useMemo(() => {
    if (!finalConv) return null;
    const cr = Math.max(1, Number(credits) || 3);
    const currentPoints = stats.cpa4 * stats.gpaCredits;
    const newTotalCredits = stats.gpaCredits + cr;
    const projectedCpa = newTotalCredits > 0 ? round2((currentPoints + finalConv.gpa4 * cr) / newTotalCredits) : finalConv.gpa4;
    const delta = round2(projectedCpa - stats.cpa4);
    return {
      currentCpa: stats.cpa4,
      projectedCpa,
      delta
    };
  }, [finalConv, credits, stats.cpa4, stats.gpaCredits]);

  // Thao tác Chế độ A
  const applyPreset = (preset) => {
    setSelectedPresetId(preset.id);
    setComponents((prev) =>
      preset.components.map((c, idx) => {
        const existing = prev.find((p) => p.name.toLowerCase() === c.name.toLowerCase());
        return {
          id: Date.now() + idx,
          name: c.name,
          weight: c.weight,
          score: existing ? existing.score : c.score,
          isFinal: !!c.isFinal
        };
      })
    );
  };

  const addComponent = () => {
    setSelectedPresetId('custom');
    setComponents((prev) => {
      const idxFinal = prev.findIndex((c) => c.isFinal);
      const newComp = { id: Date.now(), name: 'Thành phần mới', weight: 10, score: '', isFinal: false };
      if (idxFinal >= 0) {
        const copy = [...prev];
        copy.splice(idxFinal, 0, newComp);
        return copy;
      }
      return [...prev, newComp];
    });
  };

  const updateComponent = (id, field, value) => {
    if (field === 'weight') setSelectedPresetId('custom');
    setComponents((prev) => prev.map((c) => (c.id === id ? { ...c, [field]: value } : c)));
  };

  const removeComponent = (id) => {
    if (components.length <= 2) return;
    setSelectedPresetId('custom');
    setComponents((prev) => prev.filter((c) => c.id !== id));
  };

  const handleResetCalc = () => {
    setCourseName('');
    setCredits(3);
    setSelectedPresetId('10-40-50');
    setComponents([
      { id: Date.now() + 1, name: 'Chuyên cần', weight: 10, score: '', isFinal: false },
      { id: Date.now() + 2, name: 'Quá trình', weight: 40, score: '', isFinal: false },
      { id: Date.now() + 3, name: 'Kết thúc học phần', weight: 50, score: '', isFinal: true }
    ]);
    showToast('Đã làm mới biểu mẫu tính điểm theo chuẩn UTH K26.');
  };

  const handleSaveDirectly = () => {
    if (!courseName.trim()) {
      showToast('Vui lòng nhập tên môn học trước khi lưu!', 'error');
      return;
    }
    if (!isWeightValid) {
      showToast('Tổng trọng số phải bằng 100%!', 'error');
      return;
    }
    if (finalScore10 === null) {
      showToast('Vui lòng nhập đầy đủ điểm các thành phần (0 – 10)!', 'error');
      return;
    }

    const newCourse = {
      id: `c-${Date.now()}`,
      semesterId: semesterId || semesters[0]?.id,
      code: '',
      name: courseName.trim(),
      credits: Math.max(1, Math.min(10, Number(credits) || 3)),
      excludeFromGpa: false,
      inProgress: false,
      mode: 'components',
      components: components.map(({ name, weight, score, isFinal }) => ({
        name,
        weight: Number(weight),
        score: Number(score),
        isFinal: !!isFinal
      })),
      score10: finalScore10
    };
    onSaveToTranscript(newCourse);
  };

  // Tính toán cho Chế độ B (Dự báo điểm Kết thúc học phần)
  const forecastFinalWeight = 100 - (Number(forecastCcWeight) || 0) - (Number(forecastQtWeight) || 0);
  const isCcValid =
    Number(forecastCcWeight) === 0 ||
    (forecastCcScore !== '' && !isNaN(Number(forecastCcScore)) && Number(forecastCcScore) >= 0 && Number(forecastCcScore) <= 10);
  const isQtValid =
    Number(forecastQtWeight) === 0 ||
    (forecastQtScore !== '' && !isNaN(Number(forecastQtScore)) && Number(forecastQtScore) >= 0 && Number(forecastQtScore) <= 10);

  const forecastValid = forecastFinalWeight > 0 && forecastFinalWeight < 100 && isCcValid && isQtValid;
  const currentWeightedAccumulated =
    (Number(forecastCcWeight) > 0 ? Number(forecastCcScore || 0) * (Number(forecastCcWeight) / 100) : 0) +
    (Number(forecastQtWeight) > 0 ? Number(forecastQtScore || 0) * (Number(forecastQtWeight) / 100) : 0);

  const forecastTargets = UTH_GRADE_SCALE.filter((g) => g.pass);

  return (
    <div className="space-y-6">
      {/* Header + Pill Toggle chuyển 2 chế độ */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-[#0F2942]">Tính điểm Kết thúc học phần</h2>
          <p className="text-sm text-slate-500 mt-0.5">
            Nhập điểm Chuyên cần, Quá trình và Kết thúc học phần → Tổng điểm hệ 10 → Quy đổi Hệ 4 & Điểm chữ UTH
          </p>
        </div>

        {/* Pill Toggle */}
        <div className="inline-flex p-1 rounded-2xl bg-slate-200/80 border border-slate-200 self-start lg:self-auto">
          <button
            onClick={() => setCalcMode('calculate')}
            className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all flex items-center gap-2 ${
              calcMode === 'calculate'
                ? 'bg-[#0F2942] text-white shadow-sm'
                : 'text-slate-600 hover:text-[#0F2942]'
            }`}
          >
            <Calculator className="w-4 h-4" />
            <span>Tính kết quả cuối cùng</span>
          </button>
          <button
            onClick={() => setCalcMode('forecast')}
            className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all flex items-center gap-2 ${
              calcMode === 'forecast'
                ? 'bg-[#00838F] text-white shadow-sm'
                : 'text-slate-600 hover:text-[#0F2942]'
            }`}
          >
            <Sparkles className="w-4 h-4" />
            <span>Dự báo điểm thi</span>
          </button>
        </div>
      </div>

      {/* ==================== CHẾ ĐỘ A: NHẬP ĐIỂM & TÍNH KẾT QUẢ CUỐI CÙNG ==================== */}
      {calcMode === 'calculate' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Cột trái: Form nhập liệu */}
          <div className="lg:col-span-7 bg-white rounded-2xl p-5 sm:p-6 border border-slate-200/80 shadow-xs space-y-5">
            {/* Thông tin môn học */}
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
              <div className="sm:col-span-6">
                <label className="block text-xs font-semibold text-slate-600 mb-1">Tên môn học</label>
                <input
                  type="text"
                  value={courseName}
                  onChange={(e) => setCourseName(e.target.value)}
                  placeholder="VD: Cấu trúc dữ liệu & Giải thuật"
                  className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:border-[#00838F]"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-600 mb-1">Số TC</label>
                <input
                  type="number"
                  min="1"
                  max="10"
                  value={credits}
                  onChange={(e) => setCredits(e.target.value)}
                  className="w-full px-3 py-2 text-sm font-bold text-[#0F2942] border border-slate-200 rounded-xl focus:outline-none focus:border-[#00838F]"
                />
              </div>
              <div className="sm:col-span-4">
                <label className="block text-xs font-semibold text-slate-600 mb-1">Học kỳ lưu điểm</label>
                <select
                  value={semesterId}
                  onChange={(e) => setSemesterId(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:border-[#00838F] bg-white"
                >
                  {semesters.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Chọn nhanh cơ cấu trọng số chuẩn UTH K26 */}
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Cơ cấu trọng số chuẩn UTH Khóa K26
                </label>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-teal-50 text-[#00838F] border border-teal-200">
                  Áp dụng K26
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {WEIGHT_PRESETS.map((p) => {
                  const isActive = selectedPresetId === p.id;
                  return (
                    <button
                      key={p.id}
                      onClick={() => applyPreset(p)}
                      className={`p-2.5 rounded-xl text-left border transition-all ${
                        isActive
                          ? 'bg-teal-50/90 border-[#00838F] ring-1 ring-[#00838F]/30'
                          : 'bg-slate-50/70 border-slate-200/80 hover:bg-teal-50/40 hover:border-teal-300'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-1.5">
                        <span className={`text-xs font-bold ${isActive ? 'text-[#00838F]' : 'text-[#0F2942]'}`}>
                          {p.label}
                        </span>
                        <span
                          className={`text-[10px] font-semibold px-1.5 py-0.5 rounded-md shrink-0 ${
                            isActive ? 'bg-[#00838F] text-white' : 'bg-slate-200/80 text-slate-600'
                          }`}
                        >
                          {p.group}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-500 mt-1 line-clamp-1">{p.desc}</p>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Thanh tiến trình tổng % trọng số */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-slate-600">Nhập các cột điểm thành phần</span>
                <span
                  className={`font-bold px-2.5 py-0.5 rounded-full ${
                    isWeightValid ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-700'
                  }`}
                >
                  Tổng trọng số: {totalWeight}% {isWeightValid ? '✓' : '(Cần đúng 100%)'}
                </span>
              </div>
              <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-300 ${
                    isWeightValid ? 'bg-emerald-500' : totalWeight > 100 ? 'bg-red-500' : 'bg-amber-500'
                  }`}
                  style={{ width: `${Math.min(100, Math.max(0, totalWeight))}%` }}
                />
              </div>
              {!isWeightValid && (
                <p className="text-[11px] text-red-600 flex items-center gap-1">
                  <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                  Tổng phần trăm trọng số hiện tại là {totalWeight}%. Vui lòng điều chỉnh về đúng 100%.
                </p>
              )}
            </div>

            {/* Danh sách cột điểm */}
            <div className="space-y-2.5">
              <div className="hidden sm:grid sm:grid-cols-12 gap-2.5 px-3 text-[11px] font-semibold uppercase text-slate-400">
                <div className="col-span-5">Cột điểm</div>
                <div className="col-span-3">Trọng số (%)</div>
                <div className="col-span-3">Điểm (0 – 10)</div>
                <div className="col-span-1 text-center"></div>
              </div>
              {components.map((comp) => (
                <div
                  key={comp.id}
                  className={`p-3 rounded-xl border flex flex-wrap sm:grid sm:grid-cols-12 items-center gap-2.5 ${
                    comp.isFinal ? 'bg-teal-50/40 border-teal-200' : 'bg-slate-50/60 border-slate-200/80'
                  }`}
                >
                  <div className="flex-1 min-w-[130px] sm:col-span-5">
                    <input
                      type="text"
                      value={comp.name}
                      onChange={(e) => updateComponent(comp.id, 'name', e.target.value)}
                      className="w-full px-2.5 py-1.5 text-sm font-medium bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-[#00838F]"
                      placeholder="Tên thành phần"
                    />
                  </div>
                  <div className="w-20 sm:w-auto sm:col-span-3">
                    <div className="relative">
                      <input
                        type="number"
                        min="0"
                        max="100"
                        value={comp.weight}
                        onChange={(e) => updateComponent(comp.id, 'weight', e.target.value)}
                        className="w-full pl-2.5 pr-6 py-1.5 text-sm font-semibold bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-[#00838F]"
                      />
                      <span className="absolute right-2 top-1/2 -translate-y-1/2 text-xs text-slate-400">%</span>
                    </div>
                  </div>
                  <div className="w-24 sm:w-auto sm:col-span-3">
                    <input
                      type="number"
                      step="0.1"
                      min="0"
                      max="10"
                      value={comp.score}
                      onChange={(e) => updateComponent(comp.id, 'score', e.target.value)}
                      placeholder="0.0 - 10"
                      className="w-full px-2.5 py-1.5 text-sm font-bold text-[#0F2942] bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-[#00838F]"
                    />
                  </div>
                  <div className="sm:col-span-1 flex justify-center">
                    {!comp.isFinal && components.length > 2 ? (
                      <button
                        onClick={() => removeComponent(comp.id)}
                        className="p-1.5 text-slate-400 hover:text-red-600 rounded-lg"
                        title="Xóa thành phần"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    ) : (
                      <span className="text-[10px] font-bold uppercase text-[#00838F]">
                        {comp.isFinal ? 'Thi' : ''}
                      </span>
                    )}
                  </div>
                </div>
              ))}

              <button
                onClick={addComponent}
                className="w-full py-2.5 rounded-xl border border-dashed border-slate-300 text-xs font-semibold text-slate-600 hover:border-[#00838F] hover:text-[#00838F] transition-colors flex items-center justify-center gap-1.5"
              >
                <Plus className="w-3.5 h-3.5" /> Thêm cột điểm thành phần khác
              </button>
            </div>
          </div>

          {/* Cột phải: BẢNG KẾT QUẢ CUỐI CÙNG THEO LỘ TRÌNH 3 BƯỚC */}
          <div className="lg:col-span-5 flex flex-col gap-4">
            <div className="bg-gradient-to-br from-[#0F2942] to-[#133A5C] text-white rounded-2xl p-6 shadow-lg border border-white/10 flex-1 flex flex-col justify-between space-y-5">
              <div>
                <div className="flex items-center justify-between mb-4">
                  <span className="text-xs font-bold uppercase tracking-wider text-teal-300">
                    Lộ trình tính điểm cuối cùng
                  </span>
                  {finalConv && (
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-bold ${
                        finalConv.pass
                          ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/30'
                          : 'bg-red-500/20 text-red-300 border border-red-400/30'
                      }`}
                    >
                      {finalConv.pass ? 'ĐẠT HỌC PHẦN' : 'KHÔNG ĐẠT'}
                    </span>
                  )}
                </div>

                {finalConv ? (
                  <div className="space-y-3.5">
                    {/* BƯỚC 1: TỔNG HỢP ĐIỂM THÀNH PHẦN */}
                    <div className="p-3.5 rounded-xl bg-white/5 border border-white/10 space-y-2">
                      <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-teal-300">
                        <span className="w-5 h-5 rounded-full bg-teal-500/20 text-teal-200 flex items-center justify-center text-[10px]">
                          1
                        </span>
                        <span>Điểm thành phần đóng góp</span>
                      </div>
                      <div className="space-y-1.5 text-xs">
                        {componentBreakdown.map((c) => (
                          <div key={c.id} className="flex items-center justify-between text-slate-200">
                            <span className="truncate pr-2">
                              {c.name} <span className="text-slate-400">({c.weight}%)</span>
                            </span>
                            <span className="font-mono text-slate-300 shrink-0">
                              {Number(c.score).toFixed(1)} × {c.weight}% ={' '}
                              <strong className="text-white">{c.weightedScore?.toFixed(2)}</strong>
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* BƯỚC 2: TỔNG ĐIỂM HỌC TẬP CUỐI CÙNG (HỆ 10) */}
                    <div className="p-3.5 rounded-xl bg-white/10 border border-teal-400/30 flex items-center justify-between gap-3">
                      <div>
                        <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-teal-300">
                          <span className="w-5 h-5 rounded-full bg-teal-500/20 text-teal-200 flex items-center justify-center text-[10px]">
                            2
                          </span>
                          <span>Tổng điểm học tập cuối cùng</span>
                        </div>
                        <p className="text-[11px] text-slate-300 mt-1">
                          Tổng thô: {rawTotalScore10?.toFixed(2)} → Làm tròn chuẩn UTH
                        </p>
                      </div>
                      <div className="text-right shrink-0">
                        <span className="text-3xl font-black text-white">{finalConv.score10.toFixed(1)}</span>
                        <span className="text-xs text-slate-300 block">/ 10.0</span>
                      </div>
                    </div>

                    {/* BƯỚC 3: QUY ĐỔI SANG HỆ ĐIỂM 4 & ĐIỂM CHỮ */}
                    <div className="p-3.5 rounded-xl bg-white/5 border border-white/10 space-y-2.5">
                      <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-teal-300">
                        <span className="w-5 h-5 rounded-full bg-teal-500/20 text-teal-200 flex items-center justify-center text-[10px]">
                          3
                        </span>
                        <span>Quy đổi Hệ điểm 4 & Điểm chữ</span>
                      </div>
                      <div className="grid grid-cols-2 gap-3">
                        <div className="p-3 rounded-xl bg-white text-[#0F2942] flex flex-col items-center justify-center shadow-sm">
                          <span className="text-[10px] font-bold uppercase text-slate-400">Hệ điểm 4</span>
                          <span className="text-3xl font-black leading-tight text-[#00838F]">
                            {finalConv.gpa4.toFixed(1)}
                          </span>
                          <span className="text-[10px] font-semibold text-slate-500">/ 4.0</span>
                        </div>
                        <div className="p-3 rounded-xl bg-white text-[#0F2942] flex flex-col items-center justify-center shadow-sm">
                          <span className="text-[10px] font-bold uppercase text-slate-400">Điểm chữ</span>
                          <span className="text-3xl font-black leading-tight text-[#0F2942]">{finalConv.letter}</span>
                          <span className="text-[10px] font-semibold text-slate-500">{finalConv.rank}</span>
                        </div>
                      </div>
                    </div>

                    {/* Cảnh báo điểm cuối kỳ quá thấp */}
                    {finalExamLowWarning && (
                      <div className="p-3 rounded-xl bg-amber-500/15 border border-amber-400/30 text-amber-200 text-xs flex items-start gap-2">
                        <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-amber-300" />
                        <span>
                          Lưu ý: Điểm kết thúc học phần dưới 3.0. Hãy kiểm tra lại quy định điểm liệt của môn học này tại UTH.
                        </span>
                      </div>
                    )}

                    {/* Phân tích tác động CPA */}
                    {cpaImpact && (
                      <div className="p-3.5 rounded-xl bg-white/5 border border-white/10 space-y-1.5">
                        <p className="text-xs font-semibold text-teal-300 flex items-center gap-1.5">
                          <TrendingUp className="w-4 h-4" /> Tác động đến CPA tích lũy
                        </p>
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2 text-base font-bold">
                            <span className="text-slate-300">{cpaImpact.currentCpa.toFixed(2)}</span>
                            <ChevronRight className="w-4 h-4 text-teal-400" />
                            <span className="text-white text-xl">{cpaImpact.projectedCpa.toFixed(2)}</span>
                          </div>
                          <span
                            className={`px-2.5 py-1 rounded-lg text-xs font-bold ${
                              cpaImpact.delta > 0
                                ? 'bg-emerald-500/20 text-emerald-300'
                                : cpaImpact.delta < 0
                                ? 'bg-red-500/20 text-red-300'
                                : 'bg-white/10 text-slate-300'
                            }`}
                          >
                            {cpaImpact.delta > 0 ? `+${cpaImpact.delta.toFixed(2)}` : cpaImpact.delta.toFixed(2)} điểm
                          </span>
                        </div>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="py-12 text-center text-slate-300/80 text-sm space-y-2">
                    <Calculator className="w-10 h-10 mx-auto opacity-40" />
                    <p>
                      Nhập đầy đủ điểm <strong>Chuyên cần</strong>, <strong>Quá trình</strong> và{' '}
                      <strong>Kết thúc học phần</strong> (0 – 10) với tổng trọng số 100% để xem kết quả quy đổi.
                    </p>
                  </div>
                )}
              </div>

              {/* Nút hành động */}
              <div className="pt-4 border-t border-white/10 flex flex-col sm:flex-row gap-2.5">
                <button
                  onClick={handleSaveDirectly}
                  disabled={!finalConv}
                  className="flex-1 py-2.5 px-4 rounded-xl bg-[#00838F] hover:bg-[#0097A7] disabled:opacity-40 text-white text-sm font-bold flex items-center justify-center gap-2 transition-all shadow-md"
                >
                  <Save className="w-4 h-4" />
                  <span>Lưu vào bảng điểm</span>
                </button>
                <button
                  onClick={handleResetCalc}
                  className="py-2.5 px-4 rounded-xl bg-white/10 hover:bg-white/20 text-white text-sm font-semibold flex items-center justify-center gap-1.5 transition-colors"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>Làm mới</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ==================== CHẾ ĐỘ B: DỰ BÁO ĐIỂM KẾT THÚC HỌC PHẦN ==================== */}
      {calcMode === 'forecast' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Nhập điểm Chuyên cần & Quá trình */}
          <div className="lg:col-span-5 bg-white rounded-2xl p-6 border border-slate-200/80 shadow-xs space-y-5">
            <div>
              <h3 className="font-bold text-[#0F2942] text-base">Thông số Điểm Chuyên cần & Quá trình</h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Nhập điểm đã có để tính điểm thi Kết thúc học phần tối thiểu cần đạt
              </p>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-2">
                Chọn nhanh tỷ lệ UTH K26 (CC / QT / KTHP)
              </label>
              <div className="grid grid-cols-2 gap-2">
                {[
                  { cc: 10, qt: 40, label: '10% / 40% / 50% (Chuẩn K26)' },
                  { cc: 20, qt: 30, label: '20% / 30% / 50% (50/50)' },
                  { cc: 20, qt: 40, label: '20% / 40% / 40% (60/40)' },
                  { cc: 10, qt: 50, label: '10% / 50% / 40% (Thực hành)' },
                  { cc: 10, qt: 30, label: '10% / 30% / 60% (Đại cương)' },
                  { cc: 10, qt: 20, label: '10% / 20% / 70% (Lý thuyết)' }
                ].map((p) => {
                  const active = forecastCcWeight === p.cc && forecastQtWeight === p.qt;
                  return (
                    <button
                      key={p.label}
                      onClick={() => {
                        setForecastCcWeight(p.cc);
                        setForecastQtWeight(p.qt);
                      }}
                      className={`py-2 px-2.5 rounded-xl text-[11px] font-bold border transition-all text-left ${
                        active
                          ? 'bg-[#00838F] text-white border-[#00838F]'
                          : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-teal-50'
                      }`}
                    >
                      {p.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Chuyên cần */}
            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 space-y-2.5">
              <p className="text-xs font-bold text-[#0F2942]">1. Điểm Chuyên cần</p>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-500 mb-1">Trọng số (%)</label>
                  <input
                    type="number"
                    min="0"
                    max="50"
                    value={forecastCcWeight}
                    onChange={(e) => setForecastCcWeight(Math.max(0, Math.min(50, Number(e.target.value))))}
                    className="w-full px-3 py-2 text-sm font-bold text-[#0F2942] bg-white border border-slate-200 rounded-xl focus:outline-none focus:border-[#00838F]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-500 mb-1">Điểm (0 – 10)</label>
                  <input
                    type="number"
                    step="0.1"
                    min="0"
                    max="10"
                    disabled={forecastCcWeight === 0}
                    value={forecastCcScore}
                    onChange={(e) => setForecastCcScore(e.target.value)}
                    placeholder="VD: 9.0"
                    className="w-full px-3 py-2 text-sm font-bold text-[#00838F] bg-white disabled:bg-slate-100 border border-slate-200 rounded-xl focus:outline-none focus:border-[#00838F]"
                  />
                </div>
              </div>
            </div>

            {/* Quá trình */}
            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 space-y-2.5">
              <p className="text-xs font-bold text-[#0F2942]">2. Điểm Quá trình</p>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-500 mb-1">Trọng số (%)</label>
                  <input
                    type="number"
                    min="0"
                    max="80"
                    value={forecastQtWeight}
                    onChange={(e) => setForecastQtWeight(Math.max(0, Math.min(80, Number(e.target.value))))}
                    className="w-full px-3 py-2 text-sm font-bold text-[#0F2942] bg-white border border-slate-200 rounded-xl focus:outline-none focus:border-[#00838F]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-500 mb-1">Điểm (0 – 10)</label>
                  <input
                    type="number"
                    step="0.1"
                    min="0"
                    max="10"
                    disabled={forecastQtWeight === 0}
                    value={forecastQtScore}
                    onChange={(e) => setForecastQtScore(e.target.value)}
                    placeholder="VD: 8.0"
                    className="w-full px-3 py-2 text-sm font-bold text-[#00838F] bg-white disabled:bg-slate-100 border border-slate-200 rounded-xl focus:outline-none focus:border-[#00838F]"
                  />
                </div>
              </div>
            </div>

            {/* Trọng số thi còn lại */}
            <div className="flex items-center justify-between p-3.5 rounded-xl bg-teal-50 border border-teal-200 text-xs">
              <span className="font-semibold text-teal-900">Trọng số Kết thúc học phần còn lại:</span>
              <span className={`text-base font-extrabold ${forecastFinalWeight > 0 ? 'text-[#00838F]' : 'text-red-600'}`}>
                {forecastFinalWeight}%
              </span>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/70 text-xs text-slate-600 flex items-start gap-2">
              <Info className="w-4 h-4 text-[#00838F] shrink-0 mt-0.5" />
              <span>
                Điểm tích lũy hiện có từ Chuyên cần & Quá trình:{' '}
                <strong className="text-[#0F2942]">{round2(currentWeightedAccumulated).toFixed(2)}</strong> điểm.
              </span>
            </div>
          </div>

          {/* Bảng dự báo */}
          <div className="lg:col-span-7 bg-white rounded-2xl p-6 border border-slate-200/80 shadow-xs">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="font-bold text-[#0F2942] text-base">Điểm Kết thúc học phần tối thiểu cần đạt</h3>
                <p className="text-xs text-slate-500">Đánh giá độ khả thi cho từng mốc điểm chữ & hệ 4 chuẩn UTH</p>
              </div>
              <Sparkles className="w-5 h-5 text-amber-500" />
            </div>

            {!forecastValid ? (
              <div className="h-64 flex flex-col items-center justify-center text-slate-400 text-sm text-center px-4">
                <p>Vui lòng nhập điểm Chuyên cần & Quá trình hợp lệ (0 – 10) và đảm bảo trọng số Kết thúc học phần &gt; 0%.</p>
              </div>
            ) : (
              <div className="space-y-2.5">
                {forecastTargets.map((t) => {
                  const threshold = t.min10 - 0.05;
                  const rawNeeded = (threshold - currentWeightedAccumulated) / (forecastFinalWeight / 100);
                  const neededRounded = Math.ceil(rawNeeded * 10) / 10;

                  let feasibilityBadge;
                  if (rawNeeded <= 0) {
                    feasibilityBadge = (
                      <span className="px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-700 text-xs font-bold border border-emerald-200">
                        Đã chắc chắn đạt
                      </span>
                    );
                  } else if (neededRounded > 10) {
                    feasibilityBadge = (
                      <span className="px-2.5 py-1 rounded-lg bg-slate-100 text-slate-500 text-xs font-semibold">
                        Không thể đạt (&gt; 10.0)
                      </span>
                    );
                  } else if (neededRounded <= 7.0) {
                    feasibilityBadge = (
                      <div className="flex items-center gap-2">
                        <span className="text-[11px] font-semibold text-emerald-600 hidden sm:inline">Dễ đạt</span>
                        <span className="px-3 py-1 rounded-lg bg-[#0F2942] text-white text-xs font-bold">
                          Cần ≥ {neededRounded.toFixed(1)}
                        </span>
                      </div>
                    );
                  } else {
                    feasibilityBadge = (
                      <div className="flex items-center gap-2">
                        <span className="text-[11px] font-semibold text-amber-600 hidden sm:inline">Cần cố gắng</span>
                        <span className="px-3 py-1 rounded-lg bg-[#0F2942] text-white text-xs font-bold">
                          Cần ≥ {neededRounded.toFixed(1)}
                        </span>
                      </div>
                    );
                  }

                  return (
                    <div
                      key={t.letter}
                      className="flex items-center justify-between p-3 rounded-xl border border-slate-100 hover:bg-slate-50/80 transition-colors"
                    >
                      <div className="flex items-center gap-3">
                        <span className={`w-10 text-center py-1 rounded-lg text-xs font-extrabold border ${t.bg}`}>
                          {t.letter}
                        </span>
                        <div>
                          <p className="text-sm font-bold text-slate-800">
                            Tổng ≥ {t.min10.toFixed(1)}{' '}
                            <span className="text-xs font-normal text-slate-500">(Hệ 4: {t.gpa4.toFixed(1)})</span>
                          </p>
                          <p className="text-[11px] text-slate-400">{t.rank}</p>
                        </div>
                      </div>
                      <div>{feasibilityBadge}</div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

// ============================================================================
// 7. TAB 4: LẬP MỤC TIÊU HỌC TẬP & CHIẾN LƯỢC KÉO GPA (GOAL PLANNER)
// ============================================================================

function PlannerView({ data, stats, onUpdateProfile }) {
  const [simulatedUpgrades, setSimulatedUpgrades] = useState({}); // { courseId: 4.0 | 3.5 }

  const totalCredits = data.profile.totalCredits;
  const targetGpa = data.profile.targetGpa;
  const remainingCredits = Math.max(0, totalCredits - stats.gpaCredits);

  // Tính GPA trung bình bắt buộc cho các tín chỉ còn lại
  const requiredGpa = useMemo(() => {
    if (remainingCredits <= 0) return null;
    const currentPoints = stats.cpa4 * stats.gpaCredits;
    const targetTotalPoints = targetGpa * totalCredits;
    return round2((targetTotalPoints - currentPoints) / remainingCredits);
  }, [stats.cpa4, stats.gpaCredits, targetGpa, totalCredits, remainingCredits]);

  // Đánh giá mức độ khả thi
  const feasibility = useMemo(() => {
    if (remainingCredits <= 0) {
      return {
        label: stats.cpa4 >= targetGpa ? 'Đã hoàn thành CTĐT & Đạt mục tiêu' : 'Đã đủ tín chỉ — Cần học cải thiện',
        color: stats.cpa4 >= targetGpa ? 'bg-emerald-50 border-emerald-200 text-emerald-800' : 'bg-amber-50 border-amber-200 text-amber-800',
        desc: stats.cpa4 >= targetGpa ? 'Chúc mừng bạn đã đạt mục tiêu tốt nghiệp!' : 'Hãy dùng công cụ Mô phỏng học cải thiện bên dưới để nâng GPA.'
      };
    }
    if (requiredGpa <= 0) {
      return {
        label: 'Dễ dàng (Đã vượt mục tiêu)',
        color: 'bg-emerald-50 border-emerald-200 text-emerald-800',
        desc: 'Phong độ hiện tại của bạn rất tốt. Chỉ cần duy trì kết quả ổn định ở các kỳ tới.'
      };
    }
    if (requiredGpa <= 2.8) {
      return {
        label: 'Dễ dàng đạt được',
        color: 'bg-emerald-50 border-emerald-200 text-emerald-800',
        desc: 'Mục tiêu hoàn toàn nằm trong tầm tay nếu bạn giữ đều điểm B và C+ trở lên.'
      };
    }
    if (requiredGpa <= 3.35) {
      return {
        label: 'Khả thi',
        color: 'bg-teal-50 border-teal-200 text-teal-800',
        desc: 'Cần tập trung đạt nhiều điểm B+ (8.0+) và A (8.5+) ở các học phần 3–4 tín chỉ.'
      };
    }
    if (requiredGpa <= 3.75) {
      return {
        label: 'Cần nỗ lực cao',
        color: 'bg-amber-50 border-amber-200 text-amber-800',
        desc: 'Đòi hỏi phần lớn các môn còn lại phải đạt A và B+. Nên kết hợp học cải thiện 1–2 môn điểm thấp.'
      };
    }
    if (requiredGpa <= 4.0) {
      return {
        label: 'Rất thử thách',
        color: 'bg-orange-50 border-orange-200 text-orange-800',
        desc: 'Gần như toàn bộ tín chỉ còn lại phải đạt điểm A (4.0). Rất nên đăng ký học cải thiện các môn điểm C/D.'
      };
    }
    return {
      label: 'Không khả thi chỉ bằng học mới',
      color: 'bg-red-50 border-red-200 text-red-800',
      desc: 'GPA yêu cầu vượt quá 4.00. Bạn bắt buộc phải học cải thiện các môn điểm thấp hiện có để kéo CPA lên.'
    };
  }, [requiredGpa, remainingCredits, stats.cpa4, targetGpa]);

  // Danh sách các môn điểm thấp có thể học cải thiện (F, F+, D, D+, C, C+)
  const improvableCourses = useMemo(() => {
    return data.courses
      .filter((c) => !c.excludeFromGpa && !c.inProgress && c.score10 !== null && c.score10 !== '')
      .map((c) => ({ ...c, conv: convertScore10(c.score10) }))
      .filter((c) => c.conv && c.conv.gpa4 <= 2.5)
      .sort((a, b) => a.conv.gpa4 - b.conv.gpa4 || b.credits - a.credits);
  }, [data.courses]);

  // Tính CPA giả lập khi học cải thiện
  const simulatedStats = useMemo(() => {
    if (stats.gpaCredits === 0) return { newCpa: 0, delta: 0, upgradedCount: 0 };
    let totalPoints = 0;
    let upgradedCount = 0;

    data.courses.forEach((c) => {
      if (c.excludeFromGpa || c.inProgress || c.score10 === null || c.score10 === '') return;
      const conv = convertScore10(c.score10);
      if (!conv) return;
      const upgradedGpa = simulatedUpgrades[c.id];
      if (upgradedGpa !== undefined) {
        totalPoints += upgradedGpa * Number(c.credits);
        upgradedCount += 1;
      } else {
        totalPoints += conv.gpa4 * Number(c.credits);
      }
    });

    const newCpa = round2(totalPoints / stats.gpaCredits);
    return {
      newCpa,
      delta: round2(newCpa - stats.cpa4),
      upgradedCount
    };
  }, [data.courses, simulatedUpgrades, stats.gpaCredits, stats.cpa4]);

  const toggleUpgrade = (courseId, targetVal) => {
    setSimulatedUpgrades((prev) => {
      const next = { ...prev };
      if (next[courseId] === targetVal) delete next[courseId];
      else next[courseId] = targetVal;
      return next;
    });
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-[#0F2942]">Lập Mục tiêu học tập & Chiến lược kéo GPA</h2>
        <p className="text-sm text-slate-500 mt-0.5">
          Xác định GPA cần đạt cho các học kỳ tới và mô phỏng hiệu quả khi học cải thiện
        </p>
      </div>

      {/* Khu vực thiết lập mục tiêu */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs space-y-5">
          <div className="flex items-center gap-2 text-[#0F2942] font-bold">
            <SlidersHorizontal className="w-5 h-5 text-[#00838F]" />
            <h3>Thiết lập Mục tiêu tốt nghiệp</h3>
          </div>

          {/* Chọn nhanh mức xếp loại */}
          <div>
            <label className="block text-xs font-semibold text-slate-500 mb-2">Chọn nhanh mục tiêu</label>
            <div className="grid grid-cols-3 gap-2">
              {[
                { label: 'Xuất sắc', val: 3.6 },
                { label: 'Giỏi', val: 3.2 },
                { label: 'Khá', val: 2.5 }
              ].map((preset) => (
                <button
                  key={preset.label}
                  onClick={() => onUpdateProfile({ targetGpa: preset.val })}
                  className={`py-2 px-3 rounded-xl text-xs font-bold border transition-all ${
                    Math.abs(targetGpa - preset.val) < 0.01
                      ? 'bg-[#00838F] text-white border-[#00838F] shadow-xs'
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-teal-50'
                  }`}
                >
                  {preset.label} ({preset.val.toFixed(2)})
                </button>
              ))}
            </div>
          </div>

          {/* Thanh trượt GPA */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-xs font-semibold text-slate-600">GPA Mục tiêu (Hệ 4)</label>
              <span className="text-lg font-extrabold text-[#00838F]">{targetGpa.toFixed(2)}</span>
            </div>
            <input
              type="range"
              min="2.0"
              max="4.0"
              step="0.05"
              value={targetGpa}
              onChange={(e) => onUpdateProfile({ targetGpa: parseFloat(e.target.value) })}
              className="w-full accent-[#00838F] cursor-pointer"
            />
            <div className="flex justify-between text-[11px] text-slate-400 mt-1">
              <span>2.00 (TB)</span>
              <span>2.50 (Khá)</span>
              <span>3.20 (Giỏi)</span>
              <span>3.60 (XS)</span>
              <span>4.00</span>
            </div>
          </div>

          {/* Tổng tín chỉ CTĐT */}
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1.5">Tổng số tín chỉ chương trình đào tạo</label>
            <div className="flex items-center gap-2">
              <input
                type="number"
                min="60"
                max="220"
                value={totalCredits}
                onChange={(e) => {
                  const v = parseInt(e.target.value, 10);
                  if (!isNaN(v) && v > 0) onUpdateProfile({ totalCredits: v });
                }}
                className="w-28 px-3 py-2 text-sm font-bold border border-slate-200 rounded-xl focus:outline-none focus:border-[#00838F]"
              />
              <div className="flex gap-1.5">
                {[120, 130, 150].map((cr) => (
                  <button
                    key={cr}
                    onClick={() => onUpdateProfile({ totalCredits: cr })}
                    className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold ${
                      totalCredits === cr ? 'bg-[#0F2942] text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    {cr} TC
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Kết quả phân tích lộ trình */}
        <div className="lg:col-span-7 bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs flex flex-col justify-between space-y-4">
          <div>
            <h3 className="font-bold text-[#0F2942] text-base mb-4">Phân tích Lộ trình đạt mục tiêu</h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-4">
              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/70">
                <p className="text-[11px] font-semibold text-slate-500 uppercase">GPA Hiện tại</p>
                <p className="text-2xl font-extrabold text-[#0F2942] mt-1">{stats.cpa4.toFixed(2)}</p>
                <p className="text-xs text-slate-500">{stats.gpaCredits} TC đã tính</p>
              </div>
              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/70">
                <p className="text-[11px] font-semibold text-slate-500 uppercase">Tín chỉ còn lại</p>
                <p className="text-2xl font-extrabold text-[#0F2942] mt-1">{remainingCredits}</p>
                <p className="text-xs text-slate-500">trên tổng {totalCredits} TC</p>
              </div>
              <div className="p-3.5 rounded-xl bg-teal-50 border border-teal-200">
                <p className="text-[11px] font-semibold text-teal-800 uppercase">GPA Cần đạt</p>
                <p className="text-2xl font-extrabold text-[#00838F] mt-1">
                  {requiredGpa !== null ? Math.max(0, requiredGpa).toFixed(2) : '—'}
                </p>
                <p className="text-xs text-teal-700">TB cho {remainingCredits} TC tới</p>
              </div>
            </div>

            {/* Thông điệp khả thi */}
            <div className={`p-4 rounded-xl border ${feasibility.color}`}>
              <p className="font-bold text-sm">{feasibility.label}</p>
              <p className="text-xs mt-1 opacity-90">{feasibility.desc}</p>
            </div>
          </div>

          {/* Gợi ý phân bổ điểm chữ */}
          {requiredGpa !== null && requiredGpa > 0 && requiredGpa <= 4.0 && (
            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/70 text-xs text-slate-700">
              <span className="font-bold text-[#0F2942]">Gợi ý phân bổ điểm các kỳ tới: </span>
              {requiredGpa >= 3.7
                ? 'Tập trung đạt ít nhất 75% số môn điểm A (4.0) và 25% điểm B+ (3.5).'
                : requiredGpa >= 3.3
                ? 'Mục tiêu khoảng 40% môn điểm A (4.0), 40% điểm B+ (3.5) và tối đa 20% điểm B (3.0).'
                : requiredGpa >= 2.8
                ? 'Duy trì đều điểm B (3.0) và xen kẽ khoảng 30% môn đạt B+ hoặc A.'
                : 'Giữ vững các môn từ C+ (2.5) đến B (3.0) là đủ hoàn thành mục tiêu an toàn.'}
            </div>
          )}
        </div>
      </div>

      {/* Mô phỏng học cải thiện (What-if Simulator) */}
      <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
          <div>
            <h3 className="font-bold text-[#0F2942] text-base flex items-center gap-2">
              <RefreshCw className="w-4 h-4 text-[#00838F]" />
              <span>Mô phỏng Học cải thiện (What-if Simulator)</span>
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Chọn nâng điểm các học phần điểm thấp (C+, C, D+, D, F) để xem GPA tích lũy tăng lên bao nhiêu
            </p>
          </div>

          {simulatedStats.upgradedCount > 0 && (
            <div className="flex items-center gap-3 bg-[#0F2942] text-white px-4 py-2.5 rounded-xl">
              <div>
                <p className="text-[10px] uppercase tracking-wider text-teal-300">CPA Mới dự kiến</p>
                <div className="flex items-baseline gap-2">
                  <span className="text-xl font-extrabold">{simulatedStats.newCpa.toFixed(2)}</span>
                  <span className="text-xs font-bold text-emerald-400">+{simulatedStats.delta.toFixed(2)}</span>
                </div>
              </div>
              <button
                onClick={() => setSimulatedUpgrades({})}
                className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-xs"
                title="Đặt lại mô phỏng"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>

        {improvableCourses.length === 0 ? (
          <div className="p-6 text-center rounded-xl bg-emerald-50/60 border border-emerald-200/70 text-emerald-800 text-sm">
            Tuyệt vời! Bạn không có học phần nào dưới điểm B (≤ 2.5) cần học cải thiện.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {improvableCourses.map((c) => {
              const selected = simulatedUpgrades[c.id];
              return (
                <div
                  key={c.id}
                  className={`p-3.5 rounded-xl border flex items-center justify-between gap-3 transition-all ${
                    selected ? 'bg-teal-50/50 border-[#00838F]' : 'bg-slate-50/50 border-slate-200/80'
                  }`}
                >
                  <div className="min-w-0">
                    <p className="font-semibold text-sm text-slate-800 truncate">{c.name}</p>
                    <p className="text-xs text-slate-500 mt-0.5">
                      {c.credits} TC • Hiện tại:{' '}
                      <strong className="text-red-600">
                        {c.conv.letter} ({c.conv.gpa4.toFixed(1)})
                      </strong>
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      onClick={() => toggleUpgrade(c.id, 3.5)}
                      className={`px-2.5 py-1.5 rounded-lg text-xs font-bold border transition-colors ${
                        selected === 3.5
                          ? 'bg-[#00838F] text-white border-[#00838F]'
                          : 'bg-white text-slate-600 border-slate-200 hover:border-[#00838F]'
                      }`}
                    >
                      Lên B+
                    </button>
                    <button
                      onClick={() => toggleUpgrade(c.id, 4.0)}
                      className={`px-2.5 py-1.5 rounded-lg text-xs font-bold border transition-colors ${
                        selected === 4.0
                          ? 'bg-emerald-600 text-white border-emerald-600'
                          : 'bg-white text-slate-600 border-slate-200 hover:border-emerald-600'
                      }`}
                    >
                      Lên A
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

// ============================================================================
// 8. MODAL THÊM / CHỈNH SỬA HỌC PHẦN
// ============================================================================

function CourseModal({ semesters, defaultSemesterId, course, onClose, onSave }) {
  const [name, setName] = useState(course?.name || '');
  const [code, setCode] = useState(course?.code || '');
  const [credits, setCredits] = useState(course?.credits || 3);
  const [semesterId, setSemesterId] = useState(course?.semesterId || defaultSemesterId);
  const [excludeFromGpa, setExcludeFromGpa] = useState(course?.excludeFromGpa || false);
  const [inProgress, setInProgress] = useState(course?.inProgress || false);
  const [mode, setMode] = useState(course?.mode || 'components');
  const [quickScore, setQuickScore] = useState(course?.score10 !== null && course?.score10 !== undefined ? String(course.score10) : '');
  const [components, setComponents] = useState(
    course?.components && course.components.length > 0
      ? course.components.map((c, i) => ({ ...c, id: i + 1 }))
      : [
          { id: 1, name: 'Chuyên cần', weight: 10, score: '' },
          { id: 2, name: 'Quá trình', weight: 40, score: '' },
          { id: 3, name: 'Kết thúc học phần', weight: 50, score: '', isFinal: true }
        ]
  );
  const [error, setError] = useState('');

  const totalWeight = components.reduce((s, c) => s + (Number(c.weight) || 0), 0);

  const previewScore10 = useMemo(() => {
    if (inProgress) return null;
    if (mode === 'quick') {
      if (quickScore === '' || isNaN(Number(quickScore))) return null;
      return round1(Math.max(0, Math.min(10, Number(quickScore))));
    }
    return calcScoreFromComponents(components);
  }, [inProgress, mode, quickScore, components]);

  const previewConv = previewScore10 !== null ? convertScore10(previewScore10) : null;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name.trim()) {
      setError('Vui lòng nhập tên học phần.');
      return;
    }
    if (!inProgress && mode === 'components' && totalWeight !== 100) {
      setError('Tổng trọng số các cột điểm thành phần phải bằng 100%.');
      return;
    }
    if (!inProgress && previewScore10 === null) {
      setError('Vui lòng nhập đầy đủ điểm hoặc đánh dấu "Đang học".');
      return;
    }

    onSave({
      id: course?.id || `c-${Date.now()}`,
      semesterId,
      code: code.trim(),
      name: name.trim(),
      credits: Math.max(1, Math.min(10, Number(credits) || 3)),
      excludeFromGpa,
      inProgress,
      mode,
      components:
        mode === 'components'
          ? components.map(({ name: n, weight: w, score: s, isFinal }) => ({
              name: n,
              weight: Number(w),
              score: s === '' ? '' : Number(s),
              isFinal: !!isFinal
            }))
          : [],
      score10: inProgress ? null : previewScore10
    });
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl max-w-lg w-full shadow-2xl border border-slate-100 overflow-hidden my-8">
        <div className="px-6 py-4 bg-[#0F2942] text-white flex items-center justify-between">
          <h3 className="font-bold text-base">{course ? 'Chỉnh sửa học phần' : 'Thêm học phần mới'}</h3>
          <button onClick={onClose} className="p-1 text-slate-300 hover:text-white rounded-lg">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4 max-h-[80vh] overflow-y-auto">
          {error && (
            <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs font-medium text-red-700 flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Tên học phần *</label>
            <input
              type="text"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                setError('');
              }}
              placeholder="VD: Giải tích 1, Lập trình Web..."
              className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:border-[#00838F]"
              autoFocus
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Mã HP (tùy chọn)</label>
              <input
                type="text"
                value={code}
                onChange={(e) => setCode(e.target.value)}
                placeholder="0101..."
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:border-[#00838F]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Số tín chỉ (1–10)</label>
              <input
                type="number"
                min="1"
                max="10"
                value={credits}
                onChange={(e) => setCredits(e.target.value)}
                className="w-full px-3 py-2 text-sm font-bold border border-slate-200 rounded-xl focus:outline-none focus:border-[#00838F]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Học kỳ</label>
              <select
                value={semesterId}
                onChange={(e) => setSemesterId(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:border-[#00838F] bg-white"
              >
                {semesters.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Checkboxes */}
          <div className="flex flex-wrap gap-4 pt-1">
            <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={excludeFromGpa}
                onChange={(e) => setExcludeFromGpa(e.target.checked)}
                className="w-4 h-4 accent-[#00838F] rounded"
              />
              <span>Không tính vào GPA (GDTC, GDQP-AN...)</span>
            </label>
            <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={inProgress}
                onChange={(e) => setInProgress(e.target.checked)}
                className="w-4 h-4 accent-[#00838F] rounded"
              />
              <span>Đang học (chưa có điểm cuối kỳ)</span>
            </label>
          </div>

          {/* Khu vực nhập điểm */}
          {!inProgress && (
            <div className="pt-3 border-t border-slate-100 space-y-3">
              <div className="flex items-center gap-2 bg-slate-100 p-1 rounded-xl">
                <button
                  type="button"
                  onClick={() => setMode('components')}
                  className={`flex-1 py-1.5 text-xs font-semibold rounded-lg transition-all ${
                    mode === 'components' ? 'bg-white text-[#0F2942] shadow-xs' : 'text-slate-500'
                  }`}
                >
                  Chi tiết điểm thành phần
                </button>
                <button
                  type="button"
                  onClick={() => setMode('quick')}
                  className={`flex-1 py-1.5 text-xs font-semibold rounded-lg transition-all ${
                    mode === 'quick' ? 'bg-white text-[#0F2942] shadow-xs' : 'text-slate-500'
                  }`}
                >
                  Nhập nhanh điểm hệ 10
                </button>
              </div>

              {mode === 'quick' ? (
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Điểm tổng kết hệ 10 (0.0 – 10.0)</label>
                  <input
                    type="number"
                    step="0.1"
                    min="0"
                    max="10"
                    value={quickScore}
                    onChange={(e) => {
                      setQuickScore(e.target.value);
                      setError('');
                    }}
                    placeholder="VD: 8.2"
                    className="w-full px-3.5 py-2.5 text-base font-bold text-[#0F2942] border border-slate-200 rounded-xl focus:outline-none focus:border-[#00838F]"
                  />
                </div>
              ) : (
                <div className="space-y-2.5">
                  <div className="flex flex-wrap gap-1.5">
                    {WEIGHT_PRESETS.map((p) => (
                      <button
                        type="button"
                        key={p.id}
                        onClick={() =>
                          setComponents(
                            p.components.map((c, idx) => ({ ...c, id: Date.now() + idx }))
                          )
                        }
                        className="px-2 py-1 rounded-md text-[11px] font-medium bg-slate-100 hover:bg-teal-50 hover:text-[#00838F] text-slate-600"
                      >
                        {p.id}
                      </button>
                    ))}
                    <span
                      className={`ml-auto text-[11px] font-bold px-2 py-0.5 rounded-full ${
                        totalWeight === 100 ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-700'
                      }`}
                    >
                      Tổng: {totalWeight}%
                    </span>
                  </div>

                  {components.map((c) => (
                    <div key={c.id} className="flex items-center gap-2">
                      <input
                        type="text"
                        value={c.name}
                        onChange={(e) =>
                          setComponents((prev) => prev.map((x) => (x.id === c.id ? { ...x, name: e.target.value } : x)))
                        }
                        className="flex-1 px-2.5 py-1.5 text-xs border border-slate-200 rounded-lg"
                      />
                      <div className="w-16 relative">
                        <input
                          type="number"
                          value={c.weight}
                          onChange={(e) =>
                            setComponents((prev) => prev.map((x) => (x.id === c.id ? { ...x, weight: e.target.value } : x)))
                          }
                          className="w-full pl-2 pr-5 py-1.5 text-xs font-semibold border border-slate-200 rounded-lg"
                        />
                        <span className="absolute right-1.5 top-1/2 -translate-y-1/2 text-[10px] text-slate-400">%</span>
                      </div>
                      <input
                        type="number"
                        step="0.1"
                        min="0"
                        max="10"
                        value={c.score}
                        onChange={(e) => {
                          setError('');
                          setComponents((prev) => prev.map((x) => (x.id === c.id ? { ...x, score: e.target.value } : x)));
                        }}
                        placeholder="Điểm"
                        className="w-20 px-2.5 py-1.5 text-xs font-bold border border-slate-200 rounded-lg"
                      />
                    </div>
                  ))}
                </div>
              )}

              {/* Preview quy đổi tức thì */}
              {previewConv && (
                <div className="p-3.5 rounded-xl bg-teal-50/70 border border-teal-200 space-y-1.5">
                  <div className="flex items-center justify-between text-xs text-teal-900">
                    <span className="font-semibold">Tổng điểm học tập cuối cùng (Hệ 10):</span>
                    <span className="text-base font-extrabold text-[#0F2942]">{previewConv.score10.toFixed(1)}</span>
                  </div>
                  <div className="flex items-center justify-between pt-1.5 border-t border-teal-200/70">
                    <span className="text-xs font-semibold text-teal-900">Quy đổi chuẩn UTH:</span>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-[#00838F]">Hệ 4: {previewConv.gpa4.toFixed(1)}</span>
                      <span className={`px-2 py-0.5 text-xs font-bold rounded-md border ${previewConv.bg}`}>
                        {previewConv.letter}
                      </span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          <div className="flex justify-end gap-2.5 pt-4 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-sm font-medium text-slate-600 hover:bg-slate-100"
            >
              Hủy
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-xl text-sm font-semibold bg-[#00838F] hover:bg-[#006D77] text-white shadow-xs"
            >
              {course ? 'Lưu thay đổi' : 'Thêm học phần'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// ============================================================================
// 9. MODAL CÀI ĐẶT & SAO LƯU DỮ LIỆU
// ============================================================================

function SettingsModal({ data, onClose, onUpdateProfile, onResetEmpty, onLoadSample, onImportData, showToast }) {
  const [name, setName] = useState(data.profile.name);
  const [major, setMajor] = useState(data.profile.major);
  const fileInputRef = useRef(null);

  const handleExport = () => {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `uth-gpa-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Đã xuất tệp sao lưu JSON!');
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const parsed = JSON.parse(ev.target.result);
        if (parsed && parsed.profile && Array.isArray(parsed.semesters) && Array.isArray(parsed.courses)) {
          onImportData(parsed);
        } else {
          showToast('Tệp JSON không đúng định dạng UTH GPA Tracker!', 'error');
        }
      } catch {
        showToast('Không thể đọc tệp JSON này!', 'error');
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-md w-full shadow-2xl border border-slate-100 overflow-hidden">
        <div className="px-6 py-4 bg-[#0F2942] text-white flex items-center justify-between">
          <h3 className="font-bold text-base">Cài đặt & Sao lưu dữ liệu</h3>
          <button onClick={onClose} className="p-1 text-slate-300 hover:text-white">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          {/* Thông tin cá nhân */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">Thông tin sinh viên</h4>
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Họ và tên</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                onBlur={() => onUpdateProfile({ name: name.trim() || 'Sinh viên UTH' })}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:border-[#00838F]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Chuyên ngành</label>
              <input
                type="text"
                value={major}
                onChange={(e) => setMajor(e.target.value)}
                onBlur={() => onUpdateProfile({ major: major.trim() || 'Chưa cập nhật' })}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:border-[#00838F]"
              />
            </div>
          </div>

          {/* Sao lưu & Khôi phục */}
          <div className="space-y-2.5 pt-4 border-t border-slate-100">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">Sao lưu & Dữ liệu</h4>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                onClick={handleExport}
                className="flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl bg-teal-50 text-[#00838F] hover:bg-teal-100 text-xs font-bold transition-colors"
              >
                <Download className="w-4 h-4" /> Xuất JSON
              </button>
              <button
                onClick={() => fileInputRef.current?.click()}
                className="flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl bg-slate-100 text-slate-700 hover:bg-slate-200 text-xs font-bold transition-colors"
              >
                <Upload className="w-4 h-4" /> Nhập JSON
              </button>
              <input ref={fileInputRef} type="file" accept=".json" onChange={handleFileChange} className="hidden" />
            </div>

            <button
              onClick={onLoadSample}
              className="w-full flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 text-xs font-semibold transition-colors"
            >
              <FileJson className="w-4 h-4" /> Nạp lại dữ liệu mẫu UTH
            </button>

            <button
              onClick={onResetEmpty}
              className="w-full flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl bg-red-50 text-red-700 hover:bg-red-100 text-xs font-bold transition-colors"
            >
              <Trash2 className="w-4 h-4" /> Xóa dữ liệu mẫu / Bắt đầu trống
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// 10. MODAL TRA CỨU NHANH BẢNG QUY ĐỔI ĐIỂM UTH
// ============================================================================

function GradeScaleModal({ onClose }) {
  return (
    <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-lg w-full shadow-2xl border border-slate-100 overflow-hidden">
        <div className="px-6 py-4 bg-[#0F2942] text-white flex items-center justify-between">
          <div>
            <h3 className="font-bold text-base">Bảng Quy đổi Điểm Chuẩn UTH</h3>
            <p className="text-[11px] text-teal-300">Theo QĐ 750/QĐ-ĐHGTVT & Thông tư 08/2021/TT-BGDĐT</p>
          </div>
          <button onClick={onClose} className="p-1 text-slate-300 hover:text-white">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 max-h-[75vh] overflow-y-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="bg-slate-50 text-xs font-semibold text-slate-500 uppercase border-b border-slate-200">
                <th className="py-2.5 px-3">Thang điểm 10</th>
                <th className="py-2.5 px-3 text-center">Điểm chữ</th>
                <th className="py-2.5 px-3 text-center">Thang điểm 4</th>
                <th className="py-2.5 px-3 text-right">Xếp loại</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {UTH_GRADE_SCALE.map((g) => (
                <tr key={g.letter}>
                  <td className="py-2 px-3 font-medium text-slate-700">
                    {g.min10.toFixed(1)} – {g.max10.toFixed(1)}
                  </td>
                  <td className="py-2 px-3 text-center">
                    <span className={`inline-block min-w-[2.2rem] px-2 py-0.5 text-xs font-bold rounded-md border ${g.bg}`}>
                      {g.letter}
                    </span>
                  </td>
                  <td className="py-2 px-3 text-center font-bold text-[#0F2942]">{g.gpa4.toFixed(1)}</td>
                  <td className="py-2 px-3 text-right text-xs text-slate-600">{g.rank}</td>
                </tr>
              ))}
            </tbody>
          </table>

          <div className="mt-4 p-3 rounded-xl bg-teal-50/70 border border-teal-200 text-xs text-teal-900 space-y-1">
            <p className="font-bold">Lưu ý quan trọng tại UTH (Áp dụng Khóa K26):</p>
            <p>• Cơ cấu điểm K26 phổ biến: <strong>50% Quá trình (10% CC + 40% QT) – 50% KTHP</strong> và <strong>60% Quá trình (20% CC + 40% QT) – 40% KTHP</strong>; môn đại cương thường là <strong>40% – 60%</strong> hoặc <strong>30% – 70%</strong>.</p>
            <p>• Điểm C+ từ <strong>6.5 – 6.9</strong> (2.5), điểm C từ <strong>5.5 – 6.4</strong> (2.0).</p>
            <p>• Học phần đạt từ <strong>4.0 (D)</strong> trở lên. Dưới 4.0 là F (0.0).</p>
            <p>• Xếp loại tốt nghiệp: Xuất sắc (3.60–4.00), Giỏi (3.20–3.59), Khá (2.50–3.19), Trung bình (2.00–2.49).</p>
          </div>
        </div>
      </div>
    </div>
  );
}
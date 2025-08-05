
import { useState, useEffect, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { trpc } from '@/utils/trpc';
import type { 
  User, 
  Report, 
  Letter, 
  Announcement, 
  CreateReportInput,
  CreateLetterInput,
  CreateAnnouncementInput,
  LetterType
} from '../../server/src/schema';

// Demo users for authentication
const demoWargaUser: User = {
  id: 'user-1',
  email: 'warga@example.com',
  firebase_uid: 'firebase-uid-1',
  role: 'warga',
  verified: true,
  full_name: 'Ahmad Syahputra',
  nik: '3201234567890123',
  address: 'Jl. Merdeka No. 123, RT 05/RW 02',
  date_of_birth: new Date('1990-05-15'),
  place_of_birth: 'Jakarta',
  ktp_photo_url: 'https://example.com/ktp.jpg',
  username: 'ahmadsyah',
  created_at: new Date(),
  updated_at: new Date()
};

// Demo admin user
const demoAdminUser: User = {
  ...demoWargaUser,
  id: 'admin-1',
  role: 'admin',
  full_name: 'Ketua RT 05',
  username: 'imsyad'
};

interface OcrExtractionResult {
  full_name: string;
  nik: string;
  address: string;
  date_of_birth: string;
  place_of_birth: string;
}

function App() {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [activeTab, setActiveTab] = useState('home');
  const [darkMode, setDarkMode] = useState(false);

  // Auth state
  const [loginForm, setLoginForm] = useState({ username: '', password: '' });
  const [registrationStep, setRegistrationStep] = useState<'login' | 'register' | 'ocr' | 'confirm'>('login');
  const [ocrData, setOcrData] = useState<OcrExtractionResult | null>(null);

  // Data states
  const [reports, setReports] = useState<Report[]>([]);
  const [letters, setLetters] = useState<Letter[]>([]);
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [fundBalance, setFundBalance] = useState<{ balance: number; income: number; expense: number }>({
    balance: 0,
    income: 0,
    expense: 0
  });

  // Form states
  const [reportForm, setReportForm] = useState<CreateReportInput>({
    user_id: '',
    title: '',
    description: '',
    category: '',
    photo_urls: null
  });

  const [letterForm, setLetterForm] = useState<CreateLetterInput>({
    user_id: '',
    type: 'domicile',
    purpose: ''
  });

  const [announcementForm, setAnnouncementForm] = useState<CreateAnnouncementInput>({
    title: '',
    content: '',
    priority: 'medium',
    photo_urls: null,
    created_by: ''
  });

  // Load data functions
  const loadReports = useCallback(async () => {
    try {
      const result = await trpc.getReports.query();
      setReports(result);
    } catch (error) {
      console.error('Failed to load reports:', error);
    }
  }, []);

  const loadAnnouncements = useCallback(async () => {
    try {
      const result = await trpc.getAnnouncements.query();
      setAnnouncements(result);
    } catch (error) {
      console.error('Failed to load announcements:', error);
    }
  }, []);

  const loadFundBalance = useCallback(async () => {
    try {
      const result = await trpc.getFundBalance.query();
      setFundBalance(result);
    } catch (error) {
      console.error('Failed to load fund balance:', error);
    }
  }, []);

  useEffect(() => {
    if (isLoggedIn) {
      loadReports();
      loadAnnouncements();
      loadFundBalance();
    }
  }, [isLoggedIn, loadReports, loadAnnouncements, loadFundBalance]);

  // Authentication functions
  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    // Demo authentication logic
    if (loginForm.username === 'imsyad' && loginForm.password === 'imsyad1373') {
      setCurrentUser(demoAdminUser);
      setIsLoggedIn(true);
    } else if (loginForm.username === 'ahmadsyah' && loginForm.password === 'password123') {
      setCurrentUser(demoWargaUser);
      setIsLoggedIn(true);
    }
  };

  const handleKtpUpload = async () => {
    // OCR extraction simulation
    try {
      const ocrResult: OcrExtractionResult = {
        full_name: 'Ahmad Syahputra',
        nik: '3201234567890123',
        address: 'Jl. Merdeka No. 123, RT 05/RW 02',
        date_of_birth: '15-05-1990',
        place_of_birth: 'Jakarta'
      };
      setOcrData(ocrResult);
      setRegistrationStep('confirm');
    } catch (error) {
      console.error('OCR extraction failed:', error);
    }
  };

  const handleRegistration = async () => {
    // Registration logic
    setRegistrationStep('login');
    alert('Registrasi berhasil! Menunggu verifikasi admin.');
  };

  // CRUD functions
  const handleCreateReport = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) return;

    try {
      const newReport = await trpc.createReport.mutate({
        ...reportForm,
        user_id: currentUser.id
      });
      setReports((prev: Report[]) => [...prev, newReport]);
      setReportForm({
        user_id: '',
        title: '',
        description: '',
        category: '',
        photo_urls: null
      });
      alert('Laporan berhasil dibuat!');
    } catch (error) {
      console.error('Failed to create report:', error);
    }
  };

  const handleCreateLetter = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) return;

    try {
      const newLetter = await trpc.createLetter.mutate({
        ...letterForm,
        user_id: currentUser.id
      });
      setLetters((prev: Letter[]) => [...prev, newLetter]);
      setLetterForm({
        user_id: '',
        type: 'domicile',
        purpose: ''
      });
      alert('Permohonan surat berhasil dibuat!');
    } catch (error) {
      console.error('Failed to create letter:', error);
    }
  };

  const handleCreateAnnouncement = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser || currentUser.role !== 'admin') return;

    try {
      const newAnnouncement = await trpc.createAnnouncement.mutate({
        ...announcementForm,
        created_by: currentUser.id
      });
      setAnnouncements((prev: Announcement[]) => [...prev, newAnnouncement]);
      setAnnouncementForm({
        title: '',
        content: '',
        priority: 'medium',
        photo_urls: null,
        created_by: ''
      });
      alert('Pengumuman berhasil dibuat!');
    } catch (error) {
      console.error('Failed to create announcement:', error);
    }
  };

  const logout = () => {
    setCurrentUser(null);
    setIsLoggedIn(false);
    setActiveTab('home');
    setLoginForm({ username: '', password: '' });
  };

  // Authentication screens
  if (!isLoggedIn) {
    return (
      <div className={`min-h-screen ${darkMode ? 'dark bg-gray-900' : 'bg-gray-50'}`}>
        <div className="container mx-auto p-4 max-w-md">
          {/* Header */}
          <div className="text-center mb-8 mt-8">
            <h1 className="text-3xl font-bold text-blue-600 mb-2">🏘️ Warga Sydz</h1>
            <p className="text-gray-600 dark:text-gray-300">Aplikasi Warga Digital RT 05</p>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setDarkMode(!darkMode)}
              className="mt-4"
            >
              {darkMode ? '☀️ Light' : '🌙 Dark'}
            </Button>
          </div>

          {registrationStep === 'login' && (
            <Card>
              <CardHeader>
                <CardTitle>Masuk ke Akun</CardTitle>
                <CardDescription>Gunakan username dan password Anda</CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleLogin} className="space-y-4">
                  <Input
                    placeholder="Username"
                    value={loginForm.username}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                      setLoginForm((prev: typeof loginForm) => ({ ...prev, username: e.target.value }))
                    }
                    required
                  />
                  <Input
                    type="password"
                    placeholder="Password"
                    value={loginForm.password}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                      setLoginForm((prev: typeof loginForm) => ({ ...prev, password: e.target.value }))
                    }
                    required
                  />
                  <Button type="submit" className="w-full bg-blue-600 hover:bg-blue-700">
                    🔐 Masuk
                  </Button>
                </form>
                <div className="mt-4 text-center">
                  <Button 
                    variant="link" 
                    onClick={() => setRegistrationStep('register')}
                    className="text-blue-600"
                  >
                    Belum punya akun? Daftar di sini
                  </Button>
                </div>
                <div className="mt-6 p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                  <p className="text-sm text-blue-800 dark:text-blue-200">
                    <strong>Demo Login:</strong><br/>
                    Admin: imsyad / imsyad1373<br/>
                    Warga: ahmadsyah / password123
                  </p>
                </div>
              </CardContent>
            </Card>
          )}

          {registrationStep === 'register' && (
            <Card>
              <CardHeader>
                <CardTitle>Registrasi Warga Baru</CardTitle>
                <CardDescription>Upload foto KTP untuk memulai registrasi</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <Input
                    type="file"
                    accept="image/*"
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                      if (e.target.files?.[0]) {
                        setRegistrationStep('ocr');
                      }
                    }}
                  />
                  <Button 
                    onClick={() => setRegistrationStep('login')} 
                    variant="outline" 
                    className="w-full"
                  >
                    ← Kembali ke Login
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}

          {registrationStep === 'ocr' && (
            <Card>
              <CardHeader>
                <CardTitle>Memproses KTP...</CardTitle>
                <CardDescription>Mengekstrak data dari foto KTP Anda</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-center">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
                  <Button onClick={handleKtpUpload} className="w-full bg-blue-600 hover:bg-blue-700">
                    Proses KTP (Demo)
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}

          {registrationStep === 'confirm' && ocrData && (
            <Card>
              <CardHeader>
                <CardTitle>Konfirmasi Data KTP</CardTitle>
                <CardDescription>Periksa dan konfirmasi data yang diekstrak</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div>
                    <label className="text-sm font-medium">Nama Lengkap</label>
                    <Input value={ocrData.full_name} readOnly />
                  </div>
                  <div>
                    <label className="text-sm font-medium">NIK</label>
                    <Input value={ocrData.nik} readOnly />
                  </div>
                  <div>
                    <label className="text-sm font-medium">Alamat</label>
                    <Input value={ocrData.address} readOnly />
                  </div>
                  <div>
                    <label className="text-sm font-medium">Tanggal Lahir</label>
                    <Input value={ocrData.date_of_birth} readOnly />
                  </div>
                  <div>
                    <label className="text-sm font-medium">Tempat Lahir</label>
                    <Input value={ocrData.place_of_birth} readOnly />
                  </div>
                  <Input
                    placeholder="Username pilihan Anda"
                    className="mt-4"
                  />
                  <Input
                    type="password"
                    placeholder="Password"
                    className="mt-2"
                  />
                  <Button onClick={handleRegistration} className="w-full bg-green-600 hover:bg-green-700">
                    ✅ Konfirmasi & Daftar
                  </Button>
                  <Button 
                    onClick={() => setRegistrationStep('register')} 
                    variant="outline" 
                    className="w-full"
                  >
                    ← Upload Ulang KTP
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    );
  }

  // Main application
  return (
    <div className={`min-h-screen ${darkMode ? 'dark bg-gray-900' : 'bg-gray-50'}`}>
      <div className="container mx-auto p-4 max-w-4xl">
        {/* Header */}
        <div className="flex justify-between items-center mb-6 p-4 bg-white dark:bg-gray-800 rounded-lg shadow">
          <div>
            <h1 className="text-2xl font-bold text-blue-600">🏘️ Warga Sydz</h1>
            <p className="text-sm text-gray-600 dark:text-gray-300">
              Halo, {currentUser?.full_name} 
              {currentUser?.role === 'admin' && <Badge className="ml-2 bg-red-500">Admin</Badge>}
            </p>
          </div>
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setDarkMode(!darkMode)}
            >
              {darkMode ? '☀️' : '🌙'}
            </Button>
            <Button variant="outline" size="sm" onClick={logout}>
              🚪 Keluar
            </Button>
          </div>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full grid-cols-4 lg:grid-cols-6">
            <TabsTrigger value="home">🏠 Beranda</TabsTrigger>
            <TabsTrigger value="reports">📋 Laporan</TabsTrigger>
            <TabsTrigger value="letters">📄 Surat</TabsTrigger>
            <TabsTrigger value="announcements">📢 Info</TabsTrigger>
            <TabsTrigger value="forum">💬 Forum</TabsTrigger>
            <TabsTrigger value="profile">👤 Profil</TabsTrigger>
          </TabsList>

          {/* Home Tab */}
          <TabsContent value="home">
            <div className="grid gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>🏠 Selamat Datang di RT 05</CardTitle>
                  <CardDescription>Ringkasan informasi penting hari ini</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                      <h3 className="font-semibold text-blue-800 dark:text-blue-200">📋 Laporan Aktif</h3>
                      <p className="text-2xl font-bold text-blue-600">{reports.length}</p>
                    </div>
                    <div className="p-4 bg-green-50 dark:bg-green-900/20 rounded-lg">
                      <h3 className="font-semibold text-green-800 dark:text-green-200">💰 Saldo Kas</h3>
                      <p className="text-2xl font-bold text-green-600">
                        Rp {fundBalance.balance.toLocaleString('id-ID')}
                      </p>
                    </div>
                    <div className="p-4 bg-orange-50 dark:bg-orange-900/20 rounded-lg">
                      <h3 className="font-semibold text-orange-800 dark:text-orange-200">📢 Pengumuman</h3>
                      <p className="text-2xl font-bold text-orange-600">{announcements.length}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Recent Announcements */}
              <Card>
                <CardHeader>
                  <CardTitle>📢 Pengumuman Terbaru</CardTitle>
                </CardHeader>
                <CardContent>
                  {announcements.length === 0 ? (
                    <p className="text-gray-500 text-center py-4">Belum ada pengumuman terbaru</p>
                  ) : (
                    <div className="space-y-3">
                      {announcements.slice(0, 3).map((announcement: Announcement) => (
                        <div key={announcement.id} className="p-3 border rounded-lg">
                          <div className="flex justify-between items-start">
                            <h4 className="font-semibold">{announcement.title}</h4>
                            <Badge 
                              variant={
                                announcement.priority === 'high' ? 'destructive' :
                                announcement.priority === 'medium' ? 'default' : 'secondary'
                              }
                            >
                              {announcement.priority}
                            </Badge>
                          </div>
                          <p className="text-sm text-gray-600 dark:text-gray-300 mt-1">
                            {announcement.content.substring(0, 100)}...
                          </p>
                          <p className="text-xs text-gray-400 mt-2">
                            {announcement.created_at.toLocaleDateString('id-ID')}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Quick Actions */}
              <Card>
                <CardHeader>
                  <CardTitle>⚡ Aksi Cepat</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                    <Button
                      variant="outline" 
                      className="h-20 flex flex-col gap-2"
                      onClick={() => setActiveTab('reports')}
                    >
                      <span className="text-2xl">📋</span>
                      <span className="text-sm">Buat Laporan</span>
                    </Button>
                    <Button
                      variant="outline" 
                      className="h-20 flex flex-col gap-2"
                      onClick={() => setActiveTab('letters')}
                    >
                      <span className="text-2xl">📄</span>
                      <span className="text-sm">Ajukan Surat</span>
                    </Button>
                    <Button
                      variant="outline" 
                      className="h-20 flex flex-col gap-2"
                      onClick={() => setActiveTab('forum')}
                    >
                      <span className="text-2xl">💬</span>
                      <span className="text-sm">Forum Warga</span>
                    </Button>
                    <Button
                      variant="outline" 
                      className="h-20 flex flex-col gap-2"
                      onClick={() => setActiveTab('profile')}
                    >
                      <span className="text-2xl">👤</span>
                      <span className="text-sm">Profil Saya</span>
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Reports Tab */}
          <TabsContent value="reports">
            <div className="grid gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>📋 Buat Laporan Baru</CardTitle>
                  <CardDescription>Sampaikan aspirasi atau keluhan Anda</CardDescription>
                </CardHeader>
                <CardContent>
                  <form onSubmit={handleCreateReport} className="space-y-4">
                    <Input
                      placeholder="Judul laporan"
                      value={reportForm.title}
                      onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                        setReportForm((prev: CreateReportInput) => ({ ...prev, title: e.target.value }))
                      }
                      required
                    />
                    <Input
                      placeholder="Kategori (mis: Infrastruktur, Kebersihan, Keamanan)"
                      value={reportForm.category}
                      onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                        setReportForm((prev: CreateReportInput) => ({ ...prev, category: e.target.value }))
                      }
                      required
                    />
                    <textarea
                      className="w-full p-3 border rounded-md resize-none h-24"
                      placeholder="Deskripsi detail laporan..."
                      value={reportForm.description}
                      onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) =>
                        setReportForm((prev: CreateReportInput) => ({ ...prev, description: e.target.value }))
                      }
                      required
                    />
                    <Input
                      type="file"
                      multiple
                      accept="image/*"
                      onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                        // In production, upload to Cloudinary and get URLs
                        const files = Array.from(e.target.files || []);
                        if (files.length > 0) {
                          setReportForm((prev: CreateReportInput) => ({ 
                            ...prev, 
                            photo_urls: files.map((_, i) => `photo-${i}.jpg`)
                          }));
                        }
                      }}
                    />
                    <Button type="submit" className="w-full bg-blue-600 hover:bg-blue-700">
                      📤 Kirim Laporan
                    </Button>
                  </form>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>📊 Riwayat Laporan</CardTitle>
                </CardHeader>
                <CardContent>
                  {reports.length === 0 ? (
                    <p className="text-gray-500 text-center py-4">Belum ada laporan yang dibuat</p>
                  ) : (
                    <div className="space-y-3">
                      {reports.map((report: Report) => (
                        <div key={report.id} className="p-4 border rounded-lg">
                          <div className="flex justify-between items-start">
                            <div>
                              <h4 className="font-semibold">{report.title}</h4>
                              <p className="text-sm text-gray-600 dark:text-gray-300">{report.category}</p>
                              <p className="text-sm mt-1">{report.description.substring(0, 100)}...</p>
                            </div>
                            <Badge 
                              variant={
                                report.status === 'resolved' ? 'default' :
                                report.status === 'in_progress' ? 'secondary' :
                                report.status === 'rejected' ? 'destructive' : 'outline'
                              }
                            >
                              {report.status}
                            </Badge>
                          </div>
                          <div className="flex justify-between items-center mt-3 text-xs text-gray-400">
                            <span>{report.created_at.toLocaleDateString('id-ID')}</span>
                            {report.admin_response && (
                              <span className="text-blue-600">Ada tanggapan admin</span>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Letters Tab */}
          <TabsContent value="letters">
            <div className="grid gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>📄 Ajukan Surat Pengantar</CardTitle>
                  <CardDescription>Request surat keterangan dari RT</CardDescription>
                </CardHeader>
                <CardContent>
                  <form onSubmit={handleCreateLetter} className="space-y-4">
                    <select
                      className="w-full p-3 border rounded-md"
                      value={letterForm.type}
                      onChange={(e: React.ChangeEvent<HTMLSelectElement>) =>
                        setLetterForm((prev: CreateLetterInput) => ({ 
                          ...prev, 
                          type: e.target.value as LetterType
                        }))
                      }
                      required
                    >
                      <option value="domicile">Surat Keterangan Domisili</option>
                      <option value="rt_introduction">Surat Pengantar RT</option>
                      <option value="income">Surat Keterangan Penghasilan</option>
                      <option value="other">Lainnya</option>
                    </select>
                    <textarea
                      className="w-full p-3 border rounded-md resize-none h-24"
                      placeholder="Keperluan surat (mis: untuk keperluan administrasi bank, sekolah, dll)"
                      value={letterForm.purpose}
                      onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) =>
                        setLetterForm((prev: CreateLetterInput) => ({ ...prev, purpose: e.target.value }))
                      }
                      required
                    />
                    <Button type="submit" className="w-full bg-green-600 hover:bg-green-700">
                      📝 Ajukan Surat
                    </Button>
                  </form>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>📋 Status Pengajuan Surat</CardTitle>
                </CardHeader>
                <CardContent>
                  {letters.length === 0 ? (
                    <p className="text-gray-500 text-center py-4">Belum ada pengajuan surat</p>
                  ) : (
                    <div className="space-y-3">
                      {letters.map((letter: Letter) => (
                        <div key={letter.id} className="p-4 border rounded-lg">
                          <div className="flex justify-between items-start">
                            <div>
                              <h4 className="font-semibold capitalize">{letter.type.replace('_', ' ')}</h4>
                              <p className="text-sm text-gray-600 dark:text-gray-300">{letter.purpose}</p>
                            </div>
                            <Badge 
                              variant={
                                letter.status === 'ready' ? 'default' :
                                letter.status === 'approved' ? 'secondary' :
                                letter.status === 'rejected' ? 'destructive' : 'outline'
                              }
                            >
                              {letter.status}
                            </Badge>
                          </div>
                          <div className="flex justify-between items-center mt-3 text-xs text-gray-400">
                            <span>{letter.created_at.toLocaleDateString('id-ID')}</span>
                            {letter.pdf_url && (
                              <Button size="sm" variant="outline">
                                📥 Download PDF
                              </Button>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Announcements Tab */}
          <TabsContent value="announcements">
            <div className="grid gap-6">
              {currentUser?.role === 'admin' && (
                <Card>
                  <CardHeader>
                    <CardTitle>📢  Buat Pengumuman</CardTitle>
                    <CardDescription>Tambahkan pengumuman untuk warga</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <form onSubmit={handleCreateAnnouncement} className="space-y-4">
                      <Input
                        placeholder="Judul pengumuman"
                        value={announcementForm.title}
                        onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                          setAnnouncementForm((prev: CreateAnnouncementInput) => ({ ...prev, title: e.target.value }))
                        }
                        required
                      />
                      <textarea
                        className="w-full p-3 border rounded-md resize-none h-32"
                        placeholder="Isi pengumuman..."
                        value={announcementForm.content}
                        onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) =>
                          setAnnouncementForm((prev: CreateAnnouncementInput) => ({ ...prev, content: e.target.value }))
                        }
                        required
                      />
                      <select
                        className="w-full p-3 border rounded-md"
                        value={announcementForm.priority}
                        onChange={(e: React.ChangeEvent<HTMLSelectElement>) =>
                          setAnnouncementForm((prev: CreateAnnouncementInput) => ({ 
                            ...prev, 
                            priority: e.target.value as 'low' | 'medium' | 'high'
                          }))
                        }
                      >
                        <option value="low">Prioritas Rendah</option>
                        <option value="medium">Prioritas Sedang</option>
                        <option value="high">Prioritas Tinggi</option>
                      </select>
                      <Button type="submit" className="w-full bg-orange-600 hover:bg-orange-700">
                        📢 Publikasikan
                      </Button>
                    </form>
                  </CardContent>
                </Card>
              )}

              <Card>
                <CardHeader>
                  <CardTitle>📋 Semua Pengumuman</CardTitle>
                </CardHeader>
                <CardContent>
                  {announcements.length === 0 ? (
                    <p className="text-gray-500 text-center py-4">Belum ada pengumuman</p>
                  ) : (
                    <div className="space-y-4">
                      {announcements.map((announcement: Announcement) => (
                        <div key={announcement.id} className="p-4 border rounded-lg">
                          <div className="flex justify-between items-start mb-3">
                            <h3 className="text-lg font-semibold">{announcement.title}</h3>
                            <Badge 
                              variant={
                                announcement.priority === 'high' ? 'destructive' :
                                announcement.priority === 'medium' ? 'default' : 'secondary'
                              }
                            >
                              {announcement.priority === 'high' ? '🔴 Penting' :
                               announcement.priority === 'medium' ? '🟡 Sedang' : '🟢 Info'}
                            </Badge>
                          </div>
                          <p className="text-gray-700 dark:text-gray-300 whitespace-pre-wrap">
                            {announcement.content}
                          </p>
                          <div className="flex justify-between items-center mt-4 text-sm text-gray-500">
                            <span>📅 {announcement.created_at.toLocaleDateString('id-ID')}</span>
                            <span>👤 Ketua RT</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Forum Tab */}
          <TabsContent value="forum">
            <Card>
              <CardHeader>
                <CardTitle>💬 Forum Diskusi Warga</CardTitle>
                <CardDescription>Diskusi dan berbagi informasi dengan sesama warga</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-center py-8">
                  <div className="text-6xl mb-4">🚧</div>
                  <h3 className="text-lg font-semibold">Forum Dalam Pengembangan</h3>
                  <p className="text-gray-600 dark:text-gray-300">
                    Fitur forum diskusi akan segera hadir untuk memfasilitasi komunikasi antar warga.
                  </p>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Profile Tab */}
          <TabsContent value="profile">
            <div className="grid gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>👤 Profil Saya</CardTitle>
                  <CardDescription>Informasi data pribadi</CardDescription>
                </CardHeader>
                <CardContent>
                  {currentUser && (
                    <div className="space-y-4">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <label className="text-sm font-medium text-gray-600 dark:text-gray-300">Nama Lengkap</label>
                          <p className="font-semibold">{currentUser.full_name}</p>
                        </div>
                        <div>
                          <label className="text-sm font-medium text-gray-600 dark:text-gray-300">NIK</label>
                          <p className="font-semibold">{currentUser.nik}</p>
                        </div>
                        <div className="md:col-span-2">
                          <label className="text-sm font-medium text-gray-600 dark:text-gray-300">Alamat</label>
                          <p className="font-semibold">{currentUser.address}</p>
                        </div>
                        <div>
                          <label className="text-sm font-medium text-gray-600 dark:text-gray-300">Tempat Lahir</label>
                          <p className="font-semibold">{currentUser.place_of_birth}</p>
                        </div>
                        <div>
                          <label className="text-sm font-medium text-gray-600 dark:text-gray-300">Tanggal Lahir</label>
                          <p className="font-semibold">{currentUser.date_of_birth.toLocaleDateString('id-ID')}</p>
                        </div>
                        <div>
                          <label className="text-sm font-medium text-gray-600 dark:text-gray-300">Email</label>
                          <p className="font-semibold">{currentUser.email}</p>
                        </div>
                        <div>
                          <label className="text-sm font-medium text-gray-600 dark:text-gray-300">Status</label>
                          <div className="flex items-center gap-2">
                            <Badge variant={currentUser.verified ? 'default' : 'destructive'}>
                              {currentUser.verified ? '✅ Terverifikasi' : '⏳ Menunggu Verifikasi'}
                            </Badge>
                            {currentUser.role === 'admin' && (
                              <Badge className="bg-red-500">👑 Admin</Badge>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Fund Balance Details for Admin */}
              {currentUser?.role === 'admin' && (
                <Card>
                  <CardHeader>
                    <CardTitle>💰 Detail Kas RT</CardTitle>
                    <CardDescription>Ringkasan keuangan RT</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div className="p-4 bg-green-50 dark:bg-green-900/20 rounded-lg">
                        <h3 className="font-semibold text-green-800 dark:text-green-200">💰 Saldo</h3>
                        <p className="text-2xl font-bold text-green-600">
                          Rp {fundBalance.balance.toLocaleString('id-ID')}
                        </p>
                      </div>
                      <div className="p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                        <h3 className="font-semibold text-blue-800 dark:text-blue-200">📈 Pemasukan</h3>
                        <p className="text-2xl font-bold text-blue-600">
                          Rp {fundBalance.income.toLocaleString('id-ID')}
                        </p>
                      </div>
                      <div className="p-4 bg-red-50 dark:bg-red-900/20 rounded-lg">
                        <h3 className="font-semibold text-red-800 dark:text-red-200">📉 Pengeluaran</h3>
                        <p className="text-2xl font-bold text-red-600">
                          Rp {fundBalance.expense.toLocaleString('id-ID')}
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* Additional Features */}
              <Card>
                <CardHeader>
                  <CardTitle>⚙️ Fitur Tambahan</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                    <Button variant="outline" className="h-20 flex flex-col gap-2">
                      <span className="text-2xl">🗳️</span>
                      <span className="text-sm">Voting</span>
                    </Button>
                    <Button variant="outline" className="h-20 flex flex-col gap-2">
                      <span className="text-2xl">💰</span>
                      <span className="text-sm">Kas RT</span>
                    </Button>
                    <Button variant="outline" className="h-20 flex flex-col gap-2">
                      <span className="text-2xl">📅</span>
                      <span className="text-sm">Kegiatan</span>
                    </Button>
                    <Button variant="outline" className="h-20 flex flex-col gap-2">
                      <span className="text-2xl">🚨</span>
                      <span className="text-sm">Darurat</span>
                    </Button>
                    <Button variant="outline" className="h-20 flex flex-col gap-2">
                      <span className="text-2xl">📱</span>
                      <span className="text-sm">KK Digital</span>
                    </Button>
                    <Button variant="outline" className="h-20 flex flex-col gap-2">
                      <span className="text-2xl">📚</span>
                      <span className="text-sm">Edukasi</span>
                    </Button>
                    <Button variant="outline" className="h-20 flex flex-col gap-2">
                      <span className="text-2xl">📸</span>
                      <span className="text-sm">Galeri</span>
                    </Button>
                    <Button variant="outline" className="h-20 flex flex-col gap-2">
                      <span className="text-2xl">💬</span>
                      <span className="text-sm">Pesan</span>
                    </Button>
                  </div>
                </CardContent>
              </Card>

              {/* Danger Zone */}
              <Card className="border-red-200 dark:border-red-800">
                <CardHeader>
                  <CardTitle className="text-red-600">⚠️ Zona Bahaya</CardTitle>
                  <CardDescription>Tindakan yang tidak dapat dibatalkan</CardDescription>
                </CardHeader>
                <CardContent>
                  <Button variant="destructive" className="w-full">
                    🗑️ Hapus Akun
                  </Button>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}

export default App;

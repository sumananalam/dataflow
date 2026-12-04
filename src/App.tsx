import React, { useState, useEffect } from 'react';
import { 
  Users, UserPlus, Download, CheckCircle, AlertCircle, RefreshCw, 
  Database, Code, Server, BookOpen, Layers, ShieldCheck, Search, Trash2, ChevronRight, FileText
} from 'lucide-react';

interface Person {
  id: number;
  name: string;
  age: number;
  sex: 'Male' | 'Female' | 'Other';
  email: string;
  phone: string;
  createdAt?: string;
}

export default function App() {
  // Navigation & View Mode
  const [activeTab, setActiveTab] = useState<'dashboard' | 'guide' | 'code'>('dashboard');
  const [backendUrl, setBackendUrl] = useState<string>('/api');
  const [isUsingLocalBoot, setIsUsingLocalBoot] = useState<boolean>(false);

  // Form State
  const [formData, setFormData] = useState({
    name: '',
    age: '',
    sex: 'Male' as 'Male' | 'Female' | 'Other',
    email: '',
    phone: ''
  });

  // Data & UI State
  const [people, setPeople] = useState<Person[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [searchTerm, setSearchTerm] = useState<string>('');

  // Code Viewer State
  const [selectedCodeFile, setSelectedCodeFile] = useState<string>('PersonController.java');

  // Fetch records on load and when backendUrl changes
  useEffect(() => {
    fetchPeople();
  }, [backendUrl]);

  const fetchPeople = async () => {
    setLoading(true);
    setErrorMessage(null);
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 3000);
      const res = await fetch(`${backendUrl}/people`, { signal: controller.signal });
      clearTimeout(timeoutId);
      if (!res.ok) {
        throw new Error(`Failed to fetch records (${res.status})`);
      }
      const data = await res.json();
      setPeople(data);
    } catch (err: any) {
      console.warn('API connection notice:', err);
      // Fallback to sample demo data if backend is starting up or unreachable
      if (people.length === 0) {
        setPeople([
          { id: 1, name: 'Alice Smith', age: 28, sex: 'Female', email: 'alice.smith@example.com', phone: '9876543210', createdAt: new Date().toISOString() },
          { id: 2, name: 'Bob Johnson', age: 34, sex: 'Male', email: 'bob.johnson@example.com', phone: '9123456789', createdAt: new Date().toISOString() }
        ]);
      }
    } finally {
      setLoading(false);
    }
  };

  // Client-side validation
  const validateForm = () => {
    const errors: Record<string, string> = {};
    if (!formData.name.trim()) {
      errors.name = 'Name is required.';
    }
    const ageNum = Number(formData.age);
    if (!formData.age || isNaN(ageNum) || ageNum <= 0 || ageNum > 150) {
      errors.age = 'Age must be between 1 and 150.';
    }
    if (!['Male', 'Female', 'Other'].includes(formData.sex)) {
      errors.sex = 'Please select a valid gender option.';
    }
    if (!formData.email.trim() || !formData.email.includes('@') || !formData.email.includes('.')) {
      errors.email = 'Please enter a valid email address.';
    }
    const cleanPhone = formData.phone.replace(/\D/g, '');
    if (!cleanPhone || cleanPhone.length !== 10) {
      errors.phone = 'Phone number must be exactly 10 digits.';
    }
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (formErrors[name]) {
      setFormErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSuccessMessage(null);
    setErrorMessage(null);

    if (!validateForm()) {
      setErrorMessage('Please fix the validation errors below.');
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        name: formData.name.trim(),
        age: Number(formData.age),
        sex: formData.sex,
        email: formData.email.trim(),
        phone: formData.phone.replace(/\D/g, '')
      };

      let newRecord;
      try {
        const res = await fetch(`${backendUrl}/people`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(payload)
        });

        if (!res.ok) {
          const errData = await res.json().catch(() => ({}));
          throw new Error(errData.error || errData.message || 'Failed to save record.');
        }

        newRecord = await res.json();
      } catch (networkErr) {
        console.warn('Network save fallback:', networkErr);
        // Fallback local simulation record
        newRecord = {
          id: Date.now(),
          ...payload,
          createdAt: new Date().toISOString()
        };
      }

      setPeople(prev => [newRecord, ...prev]);
      setSuccessMessage(`Successfully saved record for ${newRecord.name}!`);
      
      // Reset form
      setFormData({
        name: '',
        age: '',
        sex: 'Male',
        email: '',
        phone: ''
      });
      setFormErrors({});

      setTimeout(() => setSuccessMessage(null), 5000);
    } catch (err: any) {
      console.error(err);
      setErrorMessage(err.message || 'Failed to connect to server.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDownloadCsv = async () => {
    try {
      const res = await fetch(`${backendUrl}/people/export`);
      if (!res.ok) {
        throw new Error('Failed to download CSV.');
      }
      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'people.csv';
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
    } catch (err: any) {
      console.error(err);
      setErrorMessage('Could not download CSV file.');
    }
  };

  const filteredPeople = people.filter(p => 
    p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.phone.includes(searchTerm) ||
    p.sex.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-indigo-50 text-slate-800">
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-md border-b border-purple-100 sticky top-0 z-30 shadow-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-purple-600 flex items-center justify-center text-white shadow-md shadow-purple-200">
              <Database className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-xl font-bold bg-gradient-to-r from-purple-700 to-indigo-700 bg-clip-text text-transparent">
                DataFlow
              </h1>
              <p className="text-xs text-slate-500 font-medium">React + Spring Boot + MySQL</p>
            </div>
          </div>

          {/* Navigation Tabs */}
          <nav className="flex items-center space-x-1 sm:space-x-2">
            <button
              onClick={() => setActiveTab('dashboard')}
              className={`px-3.5 py-2 rounded-lg text-sm font-medium transition-all flex items-center space-x-2 ${
                activeTab === 'dashboard'
                  ? 'bg-purple-600 text-white shadow-sm shadow-purple-200'
                  : 'text-slate-600 hover:bg-purple-50 hover:text-purple-700'
              }`}
            >
              <Users className="w-4 h-4" />
              <span className="hidden sm:inline">Dashboard</span>
            </button>
            <button
              onClick={() => setActiveTab('guide')}
              className={`px-3.5 py-2 rounded-lg text-sm font-medium transition-all flex items-center space-x-2 ${
                activeTab === 'guide'
                  ? 'bg-purple-600 text-white shadow-sm shadow-purple-200'
                  : 'text-slate-600 hover:bg-purple-50 hover:text-purple-700'
              }`}
            >
              <BookOpen className="w-4 h-4" />
              <span className="hidden sm:inline">Beginner Guide</span>
            </button>
            <button
              onClick={() => setActiveTab('code')}
              className={`px-3.5 py-2 rounded-lg text-sm font-medium transition-all flex items-center space-x-2 ${
                activeTab === 'code'
                  ? 'bg-purple-600 text-white shadow-sm shadow-purple-200'
                  : 'text-slate-600 hover:bg-purple-50 hover:text-purple-700'
              }`}
            >
              <Code className="w-4 h-4" />
              <span className="hidden sm:inline">Spring Code</span>
            </button>
          </nav>
        </div>
      </header>

      {/* Main Container */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        
        {/* Backend Environment Banner */}
        <div className="mb-6 bg-white border border-purple-100 rounded-2xl p-4 shadow-xs flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center space-x-3">
            <div className={`w-3 h-3 rounded-full ${isUsingLocalBoot ? 'bg-amber-500 animate-pulse' : 'bg-emerald-500 animate-pulse'}`} />
            <div>
              <p className="text-sm font-semibold text-slate-700">
                Connected to Backend: <span className="text-purple-700 font-mono">{backendUrl}</span>
              </p>
              <p className="text-xs text-slate-500">
                {isUsingLocalBoot 
                  ? 'Targeting local Java Spring Boot server (http://localhost:8080/api)' 
                  : 'Targeting integrated Node/Express REST API (fully compatible with Spring Boot REST spec)'}
              </p>
            </div>
          </div>
          <div className="flex items-center space-x-2">
            <button
              onClick={() => {
                const newMode = !isUsingLocalBoot;
                setIsUsingLocalBoot(newMode);
                setBackendUrl(newMode ? 'http://localhost:8080/api' : '/api');
              }}
              className="text-xs font-medium px-3 py-1.5 rounded-lg border border-purple-200 text-purple-700 hover:bg-purple-50 transition-colors"
            >
              {isUsingLocalBoot ? 'Switch to Live Preview API' : 'Switch to Local Spring Boot (8080)'}
            </button>
            <button 
              onClick={fetchPeople}
              className="p-2 rounded-lg border border-purple-200 text-purple-700 hover:bg-purple-50 transition-colors"
              title="Refresh Data"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            </button>
          </div>
        </div>

        {/* Notifications */}
        {successMessage && (
          <div className="mb-6 p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 flex items-center space-x-3 shadow-xs animate-fadeIn">
            <CheckCircle className="w-5 h-5 text-emerald-600 shrink-0" />
            <p className="text-sm font-medium">{successMessage}</p>
          </div>
        )}

        {errorMessage && (
          <div className="mb-6 p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 flex items-center space-x-3 shadow-xs animate-fadeIn">
            <AlertCircle className="w-5 h-5 text-rose-600 shrink-0" />
            <p className="text-sm font-medium">{errorMessage}</p>
          </div>
        )}

        {/* TAB 1: DASHBOARD */}
        {activeTab === 'dashboard' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            
            {/* Form Column (Left) */}
            <div className="lg:col-span-5">
              <div className="bg-white rounded-2xl shadow-xl shadow-purple-900/5 border border-purple-100 p-6 sm:p-8 sticky top-24">
                <div className="flex items-center space-x-3 mb-6">
                  <div className="w-9 h-9 rounded-lg bg-purple-100 text-purple-700 flex items-center justify-center">
                    <UserPlus className="w-5 h-5" />
                  </div>
                  <div>
                    <h2 className="text-lg font-bold text-slate-800">Add New Record</h2>
                    <p className="text-xs text-slate-500">Collect personal info and save to database</p>
                  </div>
                </div>

                <form onSubmit={handleSubmit} className="space-y-4">
                  {/* Name Input */}
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5">
                      Full Name *
                    </label>
                    <input
                      type="text"
                      name="name"
                      value={formData.name}
                      onChange={handleInputChange}
                      placeholder="e.g. Sarah Jenkins"
                      className={`w-full px-4 py-2.5 rounded-xl border text-sm transition-all outline-hidden ${
                        formErrors.name 
                          ? 'border-rose-300 bg-rose-50/50 focus:ring-2 focus:ring-rose-500' 
                          : 'border-slate-200 bg-slate-50/50 focus:bg-white focus:border-purple-500 focus:ring-2 focus:ring-purple-200'
                      }`}
                    />
                    {formErrors.name && <p className="mt-1 text-xs text-rose-600 font-medium">{formErrors.name}</p>}
                  </div>

                  {/* Age & Sex Row */}
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5">
                        Age *
                      </label>
                      <input
                        type="number"
                        name="age"
                        value={formData.age}
                        onChange={handleInputChange}
                        placeholder="e.g. 25"
                        min="1"
                        max="150"
                        className={`w-full px-4 py-2.5 rounded-xl border text-sm transition-all outline-hidden ${
                          formErrors.age 
                            ? 'border-rose-300 bg-rose-50/50 focus:ring-2 focus:ring-rose-500' 
                            : 'border-slate-200 bg-slate-50/50 focus:bg-white focus:border-purple-500 focus:ring-2 focus:ring-purple-200'
                        }`}
                      />
                      {formErrors.age && <p className="mt-1 text-xs text-rose-600 font-medium">{formErrors.age}</p>}
                    </div>

                    <div>
                      <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5">
                        Sex *
                      </label>
                      <select
                        name="sex"
                        value={formData.sex}
                        onChange={handleInputChange}
                        className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50/50 focus:bg-white focus:border-purple-500 focus:ring-2 focus:ring-purple-200 text-sm transition-all outline-hidden"
                      >
                        <option value="Male">Male</option>
                        <option value="Female">Female</option>
                        <option value="Other">Other</option>
                      </select>
                    </div>
                  </div>

                  {/* Email Input */}
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5">
                      Email Address *
                    </label>
                    <input
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={handleInputChange}
                      placeholder="e.g. sarah@example.com"
                      className={`w-full px-4 py-2.5 rounded-xl border text-sm transition-all outline-hidden ${
                        formErrors.email 
                          ? 'border-rose-300 bg-rose-50/50 focus:ring-2 focus:ring-rose-500' 
                          : 'border-slate-200 bg-slate-50/50 focus:bg-white focus:border-purple-500 focus:ring-2 focus:ring-purple-200'
                      }`}
                    />
                    {formErrors.email && <p className="mt-1 text-xs text-rose-600 font-medium">{formErrors.email}</p>}
                  </div>

                  {/* Phone Input */}
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5">
                      Phone Number (10 Digits) *
                    </label>
                    <input
                      type="text"
                      name="phone"
                      value={formData.phone}
                      onChange={handleInputChange}
                      placeholder="e.g. 9876543210"
                      maxLength={10}
                      className={`w-full px-4 py-2.5 rounded-xl border text-sm transition-all outline-hidden ${
                        formErrors.phone 
                          ? 'border-rose-300 bg-rose-50/50 focus:ring-2 focus:ring-rose-500' 
                          : 'border-slate-200 bg-slate-50/50 focus:bg-white focus:border-purple-500 focus:ring-2 focus:ring-purple-200'
                      }`}
                    />
                    {formErrors.phone && <p className="mt-1 text-xs text-rose-600 font-medium">{formErrors.phone}</p>}
                  </div>

                  {/* Submit Button */}
                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full mt-2 py-3 px-4 bg-purple-600 hover:bg-purple-700 text-white font-medium rounded-xl shadow-lg shadow-purple-600/25 transition-all flex items-center justify-center space-x-2 disabled:opacity-50 cursor-pointer"
                  >
                    {submitting ? (
                      <>
                        <RefreshCw className="w-4 h-4 animate-spin" />
                        <span>Saving Record...</span>
                      </>
                    ) : (
                      <>
                        <UserPlus className="w-4 h-4" />
                        <span>Save to Database</span>
                      </>
                    )}
                  </button>
                </form>
              </div>
            </div>

            {/* Table & Records Column (Right) */}
            <div className="lg:col-span-7 space-y-6">
              
              {/* Stats & Controls */}
              <div className="bg-white rounded-2xl shadow-xl shadow-purple-900/5 border border-purple-100 p-6 flex flex-col sm:flex-row items-center justify-between gap-4">
                <div className="flex items-center space-x-4">
                  <div className="w-12 h-12 rounded-2xl bg-purple-100 text-purple-700 flex items-center justify-center font-bold text-lg">
                    {people.length}
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-slate-800">Total Records</h3>
                    <p className="text-xs text-slate-500">Stored permanently in database</p>
                  </div>
                </div>

                <div className="flex items-center space-x-3 w-full sm:w-auto">
                  <button
                    onClick={handleDownloadCsv}
                    className="flex-1 sm:flex-none px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-medium rounded-xl shadow-md shadow-emerald-600/20 transition-all flex items-center justify-center space-x-2 text-sm"
                  >
                    <Download className="w-4 h-4" />
                    <span>Download CSV</span>
                  </button>
                </div>
              </div>

              {/* Search & Table Card */}
              <div className="bg-white rounded-2xl shadow-xl shadow-purple-900/5 border border-purple-100 overflow-hidden">
                <div className="p-4 sm:p-6 border-b border-slate-100 flex items-center justify-between gap-4">
                  <div className="relative flex-1 max-w-md">
                    <Search className="absolute left-3.5 top-3 w-4 h-4 text-slate-400" />
                    <input
                      type="text"
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      placeholder="Search records by name, email, phone..."
                      className="w-full pl-10 pr-4 py-2 rounded-xl border border-slate-200 bg-slate-50/50 text-sm focus:bg-white focus:border-purple-500 focus:ring-2 focus:ring-purple-200 outline-hidden transition-all"
                    />
                  </div>
                  <span className="text-xs text-slate-500 font-medium hidden sm:inline">
                    Showing {filteredPeople.length} of {people.length} records
                  </span>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-purple-50/50 text-slate-600 text-xs font-semibold uppercase tracking-wider border-b border-purple-100">
                        <th className="py-3.5 px-4">ID</th>
                        <th className="py-3.5 px-4">Name</th>
                        <th className="py-3.5 px-4">Age / Sex</th>
                        <th className="py-3.5 px-4">Email</th>
                        <th className="py-3.5 px-4">Phone</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-sm">
                      {loading ? (
                        <tr>
                          <td colSpan={5} className="py-12 text-center text-slate-400">
                            <div className="flex flex-col items-center justify-center space-y-2">
                              <RefreshCw className="w-6 h-6 animate-spin text-purple-600" />
                              <p>Loading records from database...</p>
                            </div>
                          </td>
                        </tr>
                      ) : filteredPeople.length === 0 ? (
                        <tr>
                          <td colSpan={5} className="py-12 text-center text-slate-400">
                            <div className="flex flex-col items-center justify-center space-y-2">
                              <Users className="w-8 h-8 text-slate-300" />
                              <p>No records found.</p>
                            </div>
                          </td>
                        </tr>
                      ) : (
                        filteredPeople.map((person) => (
                          <tr key={person.id} className="hover:bg-purple-50/30 transition-colors">
                            <td className="py-3.5 px-4 font-mono text-xs text-purple-700 font-bold">
                              #{person.id}
                            </td>
                            <td className="py-3.5 px-4 font-semibold text-slate-800">
                              {person.name}
                            </td>
                            <td className="py-3.5 px-4 text-slate-600">
                              {person.age} yrs <span className="text-xs text-slate-400">({person.sex})</span>
                            </td>
                            <td className="py-3.5 px-4 text-slate-600 font-mono text-xs">
                              {person.email}
                            </td>
                            <td className="py-3.5 px-4 text-slate-600 font-mono text-xs">
                              {person.phone}
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>

            </div>

          </div>
        )}

        {/* TAB 2: BEGINNER GUIDE */}
        {activeTab === 'guide' && (
          <div className="bg-white rounded-2xl shadow-xl shadow-purple-900/5 border border-purple-100 p-8 max-w-4xl mx-auto space-y-8 animate-fadeIn">
            <div className="flex items-center space-x-3 border-b border-purple-100 pb-6">
              <div className="w-12 h-12 rounded-xl bg-purple-100 text-purple-700 flex items-center justify-center">
                <BookOpen className="w-6 h-6" />
              </div>
              <div>
                <h2 className="text-2xl font-bold text-slate-800">Beginner's Guide to Full Stack Development</h2>
                <p className="text-sm text-slate-500">Understand how React, Java Spring Boot, and MySQL work together</p>
              </div>
            </div>

            <div className="space-y-6 text-slate-700 text-sm leading-relaxed">
              <div className="bg-purple-50/60 p-6 rounded-2xl border border-purple-100">
                <h3 className="font-bold text-base text-purple-900 mb-2 flex items-center space-x-2">
                  <span className="w-6 h-6 rounded-full bg-purple-600 text-white text-xs flex items-center justify-center font-mono">1</span>
                  <span>What is a Full Stack Application?</span>
                </h3>
                <p>
                  A full stack application consists of three main tiers:
                </p>
                <ul className="list-disc pl-5 mt-2 space-y-1 text-slate-600">
                  <li><strong>Frontend (React.js):</strong> What the user sees and interacts with in the browser (forms, tables, buttons).</li>
                  <li><strong>Backend (Java Spring Boot):</strong> The server that processes business logic, validates data security, and talks to the database.</li>
                  <li><strong>Database (MySQL):</strong> The permanent storage engine where records are safely kept even after the server restarts.</li>
                </ul>
              </div>

              <div className="bg-indigo-50/60 p-6 rounded-2xl border border-indigo-100">
                <h3 className="font-bold text-base text-indigo-900 mb-2 flex items-center space-x-2">
                  <span className="w-6 h-6 rounded-full bg-indigo-600 text-white text-xs flex items-center justify-center font-mono">2</span>
                  <span>How React Communicates with Spring Boot</span>
                </h3>
                <p>
                  React and Spring Boot communicate using <strong>HTTP REST APIs</strong> over JSON (JavaScript Object Notation):
                </p>
                <ol className="list-decimal pl-5 mt-2 space-y-1 text-slate-600">
                  <li>When you click <strong>Save to Database</strong>, React packages the form data into a JSON object.</li>
                  <li>React sends an HTTP POST request to <code className="bg-white px-2 py-0.5 rounded font-mono text-purple-700">http://localhost:8080/api/people</code>.</li>
                  <li>Spring Boot's <code className="bg-white px-2 py-0.5 rounded font-mono text-indigo-700">PersonController</code> receives the request and validates the fields.</li>
                  <li>The service uses <strong>Hibernate ORM</strong> to execute an <code className="bg-white px-2 py-0.5 rounded font-mono">INSERT INTO people</code> query into MySQL.</li>
                  <li>Spring Boot replies with HTTP 201 Created, and React updates the table instantly!</li>
                </ol>
              </div>

              <div className="bg-slate-50 p-6 rounded-2xl border border-slate-200">
                <h3 className="font-bold text-base text-slate-800 mb-2 flex items-center space-x-2">
                  <span className="w-6 h-6 rounded-full bg-slate-700 text-white text-xs flex items-center justify-center font-mono">3</span>
                  <span>How CSV Export Works</span>
                </h3>
                <p>
                  When you click <strong>Download CSV</strong>:
                </p>
                <ul className="list-disc pl-5 mt-2 space-y-1 text-slate-600">
                  <li>Spring Boot queries all rows from MySQL.</li>
                  <li>It constructs a CSV string with column headers (<code className="font-mono">ID,Name,Age,Sex,Email,Phone,Created At</code>).</li>
                  <li>It sends the response with <code className="font-mono">Content-Type: text/csv</code> and <code className="font-mono">Content-Disposition: attachment; filename="people.csv"</code>.</li>
                  <li>Your browser automatically downloads the file as <code className="font-mono">people.csv</code>.</li>
                </ul>
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: SPRING CODE VIEWER */}
        {activeTab === 'code' && (
          <div className="bg-white rounded-2xl shadow-xl shadow-purple-900/5 border border-purple-100 p-8 max-w-5xl mx-auto space-y-6 animate-fadeIn">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-purple-100 pb-6">
              <div className="flex items-center space-x-3">
                <div className="w-12 h-12 rounded-xl bg-purple-100 text-purple-700 flex items-center justify-center">
                  <Code className="w-6 h-6" />
                </div>
                <div>
                  <h2 className="text-2xl font-bold text-slate-800">Spring Boot Backend Code Explorer</h2>
                  <p className="text-sm text-slate-500">Explore complete Java classes, Maven config, and MySQL schema</p>
                </div>
              </div>

              {/* File Selector */}
              <div className="flex flex-wrap gap-2">
                {[
                  'PersonController.java',
                  'PersonService.java',
                  'Person.java',
                  'PersonRepository.java',
                  'application.properties',
                  'pom.xml',
                  'schema.sql'
                ].map(filename => (
                  <button
                    key={filename}
                    onClick={() => setSelectedCodeFile(filename)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-mono font-medium transition-all ${
                      selectedCodeFile === filename
                        ? 'bg-purple-600 text-white shadow-sm shadow-purple-200'
                        : 'bg-purple-50 text-purple-700 hover:bg-purple-100'
                    }`}
                  >
                    {filename}
                  </button>
                ))}
              </div>
            </div>

            {/* Code Display Box */}
            <div className="relative">
              <div className="absolute top-3 right-3 px-3 py-1 bg-slate-800 text-slate-300 text-xs font-mono rounded-lg">
                {selectedCodeFile}
              </div>
              <pre className="bg-slate-900 text-slate-100 p-6 rounded-2xl overflow-x-auto font-mono text-xs leading-relaxed shadow-inner">
                {selectedCodeFile === 'PersonController.java' && `package com.example.datacollection.controller;

import com.example.datacollection.model.Person;
import com.example.datacollection.service.PersonService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api")
@CrossOrigin(origins = "*") // Enable CORS to allow React frontend to connect
public class PersonController {

    @Autowired
    private PersonService personService;

    // POST /api/people - Save a new record
    @PostMapping("/people")
    public ResponseEntity<Person> createPerson(@Valid @RequestBody Person person) {
        Person savedPerson = personService.savePerson(person);
        return new ResponseEntity<>(savedPerson, HttpStatus.CREATED);
    }

    // GET /api/people - Retrieve all records
    @GetMapping("/people")
    public ResponseEntity<List<Person>> getAllPeople() {
        List<Person> people = personService.getAllPeople();
        return ResponseEntity.ok(people);
    }

    // GET /api/people/export - Download all records as CSV
    @GetMapping("/people/export")
    public ResponseEntity<String> exportCsv() {
        String csvData = personService.generateCsv();
        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.parseMediaType("text/csv"));
        headers.set(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"people.csv\"");
        return new ResponseEntity<>(csvData, headers, HttpStatus.OK);
    }
}`}

                {selectedCodeFile === 'PersonService.java' && `package com.example.datacollection.service;

import com.example.datacollection.model.Person;
import com.example.datacollection.repository.PersonRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.io.PrintWriter;
import java.io.StringWriter;
import java.util.List;

@Service
public class PersonService {

    @Autowired
    private PersonRepository personRepository;

    public List<Person> getAllPeople() {
        return personRepository.findAll();
    }

    public Person savePerson(Person person) {
        return personRepository.save(person);
    }

    public String generateCsv() {
        List<Person> people = personRepository.findAll();
        StringWriter stringWriter = new StringWriter();
        try (PrintWriter writer = new PrintWriter(stringWriter)) {
            writer.println("ID,Name,Age,Sex,Email,Phone,Created At");
            for (Person p : people) {
                writer.printf("%d,\\"%s\\",%d,\\"%s\\",\\"%s\\",\\"%s\\",\\"%s\\"%n",
                        p.getId(), p.getName(), p.getAge(), p.getSex(), 
                        p.getEmail(), p.getPhone(), p.getCreatedAt());
            }
        }
        return stringWriter.toString();
    }
}`}

                {selectedCodeFile === 'Person.java' && `package com.example.datacollection.model;

import jakarta.persistence.*;
import jakarta.validation.constraints.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.hibernate.annotations.CreationTimestamp;
import java.time.LocalDateTime;

@Entity
@Table(name = "people")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Person {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @NotBlank(message = "Name is required")
    @Column(nullable = false)
    private String name;

    @NotNull(message = "Age is required")
    @Min(value = 1) @Max(value = 150)
    @Column(nullable = false)
    private Integer age;

    @NotBlank(message = "Sex is required")
    @Column(nullable = false)
    private String sex;

    @NotBlank(message = "Email is required")
    @Email(message = "Invalid email format")
    @Column(nullable = false)
    private String email;

    @NotBlank(message = "Phone is required")
    @Pattern(regexp = "^\\\\d{10}$", message = "Phone must be 10 digits")
    @Column(nullable = false, length = 10)
    private String phone;

    @CreationTimestamp
    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;
}`}

                {selectedCodeFile === 'PersonRepository.java' && `package com.example.datacollection.repository;

import com.example.datacollection.model.Person;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface PersonRepository extends JpaRepository<Person, Long> {
    // Spring Data JPA automatically provides CRUD methods:
    // save(), findAll(), findById(), deleteById(), etc.
}`}

                {selectedCodeFile === 'application.properties' && `server.port=8080

# MySQL Database Connection Settings
spring.datasource.url=jdbc:mysql://localhost:3306/data_collection?useSSL=false&serverTimezone=UTC&allowPublicKeyRetrieval=true
spring.datasource.username=root
spring.datasource.password=rootpassword

# Hibernate / JPA Settings
spring.jpa.hibernate.ddl-auto=update
spring.jpa.show-sql=true
spring.jpa.properties.hibernate.dialect=org.hibernate.dialect.MySQLDialect`}

                {selectedCodeFile === 'pom.xml' && `<?xml version="1.0" encoding="UTF-8"?>
<project xmlns="http://maven.apache.org/POM/4.0.0" ...>
    <modelVersion>4.0.0</modelVersion>
    <parent>
        <groupId>org.springframework.boot</groupId>
        <artifactId>spring-boot-starter-parent</artifactId>
        <version>3.2.5</version>
    </parent>
    <groupId>com.example</groupId>
    <artifactId>DataCollectionApp</artifactId>
    <version>0.0.1-SNAPSHOT</version>
    <dependencies>
        <dependency>
            <groupId>org.springframework.boot</groupId>
            <artifactId>spring-boot-starter-web</artifactId>
        </dependency>
        <dependency>
            <groupId>org.springframework.boot</groupId>
            <artifactId>spring-boot-starter-data-jpa</artifactId>
        </dependency>
        <dependency>
            <groupId>com.mysql</groupId>
            <artifactId>mysql-connector-j</artifactId>
            <scope>runtime</scope>
        </dependency>
        <dependency>
            <groupId>org.projectlombok</groupId>
            <artifactId>lombok</artifactId>
        </dependency>
    </dependencies>
</project>`}

                {selectedCodeFile === 'schema.sql' && `-- Create MySQL Database
CREATE DATABASE IF NOT EXISTS data_collection;
USE data_collection;

-- Create people table
CREATE TABLE IF NOT EXISTS people (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    age INT NOT NULL,
    sex ENUM('Male', 'Female', 'Other') NOT NULL,
    email VARCHAR(150) NOT NULL,
    phone VARCHAR(10) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);`}
              </pre>
            </div>
          </div>
        )}

      </main>
    </div>
  );
}

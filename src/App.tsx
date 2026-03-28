import React, { useState, useEffect, useRef } from 'react';
import { NetworkMap } from './components/NetworkMap';
import { 
  Shield, 
  Cpu, 
  Activity, 
  Lock, 
  Terminal, 
  Globe, 
  Zap, 
  Search, 
  Settings, 
  Bell, 
  User, 
  ChevronRight,
  Database,
  Network,
  AlertTriangle,
  CheckCircle2,
  Send,
  Loader2,
  Menu,
  X,
  Copy,
  Check
} from 'lucide-react';
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  AreaChart, 
  Area,
  BarChart,
  Bar
} from 'recharts';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from './lib/utils';
import { kernelQuery } from './services/kernel';

// Mock data for security monitoring
const securityData = [
  { time: '00:00', threats: 12, traffic: 450, latency: 12 },
  { time: '04:00', threats: 8, traffic: 320, latency: 15 },
  { time: '08:00', threats: 25, traffic: 890, latency: 22 },
  { time: '12:00', threats: 42, traffic: 1200, latency: 35 },
  { time: '16:00', threats: 30, traffic: 950, latency: 28 },
  { time: '20:00', threats: 15, traffic: 600, latency: 18 },
  { time: '23:59', threats: 10, traffic: 400, latency: 14 },
];

const networkStatus = [
  { name: 'Core Kernel', status: 'Operational', load: '12%', color: 'text-green-400' },
  { name: 'Neural Engine', status: 'Operational', load: '45%', color: 'text-green-400' },
  { name: 'Security Firewall', status: 'Active', load: '8%', color: 'text-green-400' },
  { name: 'Data Sovereignty', status: 'Protected', load: '0%', color: 'text-blue-400' },
  { name: 'External Gateway', status: 'Monitored', load: '22%', color: 'text-yellow-400' },
];

export default function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [kernelMessages, setKernelMessages] = useState<{ role: 'user' | 'kernel', text: string }[]>([
    { role: 'kernel', text: 'Noyau MILYES_IA v9 initialisé. Prêt pour l\'orchestration souveraine.' }
  ]);
  const [inputMessage, setInputMessage] = useState('');
  const [isKernelLoading, setIsKernelLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [kernelMessages]);

  const [copiedId, setCopiedId] = useState<string | number | null>(null);

  const handleCopy = (text: string, id: string | number) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputMessage.trim() || isKernelLoading) return;

    const userMsg = inputMessage;
    setInputMessage('');
    setKernelMessages(prev => [...prev, { role: 'user', text: userMsg }]);
    setIsKernelLoading(true);

    try {
      const history = kernelMessages.map(m => ({
        role: m.role === 'user' ? 'user' : 'model',
        parts: [{ text: m.text }]
      }));
      const response = await kernelQuery(userMsg, history);
      setKernelMessages(prev => [...prev, { role: 'kernel', text: response || 'Erreur de communication avec le noyau.' }]);
    } catch (error) {
      setKernelMessages(prev => [...prev, { role: 'kernel', text: 'Alerte : Échec de la liaison avec le noyau MILYES_IA v9.' }]);
    } finally {
      setIsKernelLoading(false);
    }
  };

  return (
    <div className="flex h-screen bg-[#050505] text-white font-sans selection:bg-[#00ff41] selection:text-black">
      {/* Sidebar */}
      <motion.aside 
        initial={false}
        animate={{ width: isSidebarOpen ? 280 : 80 }}
        className="border-r border-white/10 bg-[#0a0a0a] flex flex-col z-50"
      >
        <div className="p-6 flex items-center gap-4">
          <div className="w-10 h-10 bg-[#00ff41]/20 rounded-lg flex items-center justify-center border border-[#00ff41]/50">
            <Shield className="w-6 h-6 text-[#00ff41]" />
          </div>
          {isSidebarOpen && (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex flex-col"
            >
              <span className="font-bold text-lg tracking-tight">Souveraineté</span>
              <span className="text-[10px] text-[#00ff41] font-mono uppercase tracking-widest">Numérique</span>
            </motion.div>
          )}
        </div>

        <nav className="flex-1 px-4 py-6 space-y-2">
          <SidebarItem 
            icon={<Activity />} 
            label="Dashboard" 
            active={activeTab === 'dashboard'} 
            onClick={() => setActiveTab('dashboard')} 
            isOpen={isSidebarOpen}
          />
          <SidebarItem 
            icon={<Cpu />} 
            label="Noyau MILYES_IA" 
            active={activeTab === 'kernel'} 
            onClick={() => setActiveTab('kernel')} 
            isOpen={isSidebarOpen}
          />
          <SidebarItem 
            icon={<Network />} 
            label="Réseau" 
            active={activeTab === 'network'} 
            onClick={() => setActiveTab('network')} 
            isOpen={isSidebarOpen}
          />
          <SidebarItem 
            icon={<Database />} 
            label="Données" 
            active={activeTab === 'data'} 
            onClick={() => setActiveTab('data')} 
            isOpen={isSidebarOpen}
          />
          <SidebarItem 
            icon={<Lock />} 
            label="Sécurité" 
            active={activeTab === 'security'} 
            onClick={() => setActiveTab('security')} 
            isOpen={isSidebarOpen}
          />
        </nav>

        <div className="p-4 border-t border-white/10">
          <button 
            onClick={() => setIsSidebarOpen(!isSidebarOpen)}
            className="w-full h-10 flex items-center justify-center hover:bg-white/5 rounded-lg transition-colors"
          >
            {isSidebarOpen ? <Menu className="w-5 h-5" /> : <ChevronRight className="w-5 h-5" />}
          </button>
        </div>
      </motion.aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col overflow-hidden relative">
        <div className="absolute inset-0 cyber-grid opacity-20 pointer-events-none" />
        
        {/* Header */}
        <header className="h-16 border-b border-white/10 bg-[#0a0a0a]/80 backdrop-blur-md flex items-center justify-between px-8 z-40">
          <div className="flex items-center gap-4">
            <h2 className="text-sm font-mono text-white/60 uppercase tracking-widest">
              Système : <span className="text-[#00ff41]">MILYES_IA v9.0.4</span>
            </h2>
            <div className="flex items-center gap-2 px-3 py-1 bg-green-500/10 border border-green-500/20 rounded-full">
              <div className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse" />
              <span className="text-[10px] text-green-500 font-bold uppercase">Souverain</span>
            </div>
          </div>

          <div className="flex items-center gap-6">
            <div className="relative">
              <Search className="w-4 h-4 text-white/40 absolute left-3 top-1/2 -translate-y-1/2" />
              <input 
                type="text" 
                placeholder="Rechercher..." 
                className="bg-white/5 border border-white/10 rounded-full py-1.5 pl-10 pr-4 text-xs focus:outline-none focus:border-[#00ff41]/50 w-64 transition-all"
              />
            </div>
            <div className="flex items-center gap-4">
              <button className="relative p-2 hover:bg-white/5 rounded-full transition-colors">
                <Bell className="w-5 h-5 text-white/60" />
                <span className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full border-2 border-[#0a0a0a]" />
              </button>
              <button className="flex items-center gap-2 p-1 pr-3 hover:bg-white/5 rounded-full transition-colors">
                <div className="w-8 h-8 bg-[#00ff41]/20 rounded-full flex items-center justify-center border border-[#00ff41]/30">
                  <User className="w-4 h-4 text-[#00ff41]" />
                </div>
                <span className="text-xs font-medium">M. Ilyes Zoubirou</span>
              </button>
            </div>
          </div>
        </header>

        {/* Content Area */}
        <div className="flex-1 overflow-y-auto p-8 z-10">
          <AnimatePresence mode="wait">
            {activeTab === 'dashboard' && (
              <motion.div 
                key="dashboard"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="space-y-8"
              >
                {/* Stats Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                  <StatCard 
                    title="Menaces Bloquées" 
                    value="1,284" 
                    change="+12%" 
                    icon={<Shield className="text-red-400" />} 
                    color="red"
                  />
                  <StatCard 
                    title="Trafic Réseau" 
                    value="4.2 TB" 
                    change="+5.4%" 
                    icon={<Globe className="text-blue-400" />} 
                    color="blue"
                  />
                  <StatCard 
                    title="Uptime Système" 
                    value="99.99%" 
                    change="Stable" 
                    icon={<Zap className="text-yellow-400" />} 
                    color="yellow"
                  />
                  <StatCard 
                    title="Score de Souveraineté" 
                    value="98/100" 
                    change="+2" 
                    icon={<CheckCircle2 className="text-green-400" />} 
                    color="green"
                  />
                </div>

                {/* Charts Section */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  <div className="lg:col-span-2 bg-[#0a0a0a] border border-white/10 rounded-2xl p-6">
                    <div className="flex items-center justify-between mb-8">
                      <h3 className="font-bold text-lg">Analyse des Menaces en Temps Réel</h3>
                      <div className="flex items-center gap-4 text-xs font-mono">
                        <div className="flex items-center gap-2">
                          <div className="w-3 h-3 bg-[#00ff41] rounded-full" />
                          <span>Trafic</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <div className="w-3 h-3 bg-red-500 rounded-full" />
                          <span>Menaces</span>
                        </div>
                      </div>
                    </div>
                    <div className="h-[300px] w-full">
                      <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={securityData}>
                          <defs>
                            <linearGradient id="colorTraffic" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="5%" stopColor="#00ff41" stopOpacity={0.3}/>
                              <stop offset="95%" stopColor="#00ff41" stopOpacity={0}/>
                            </linearGradient>
                            <linearGradient id="colorThreats" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="5%" stopColor="#ef4444" stopOpacity={0.3}/>
                              <stop offset="95%" stopColor="#ef4444" stopOpacity={0}/>
                            </linearGradient>
                          </defs>
                          <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                          <XAxis 
                            dataKey="time" 
                            stroke="rgba(255,255,255,0.3)" 
                            fontSize={10} 
                            tickLine={false} 
                            axisLine={false}
                          />
                          <YAxis 
                            stroke="rgba(255,255,255,0.3)" 
                            fontSize={10} 
                            tickLine={false} 
                            axisLine={false}
                          />
                          <Tooltip 
                            contentStyle={{ backgroundColor: '#0a0a0a', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px' }}
                            itemStyle={{ fontSize: '12px' }}
                          />
                          <Area type="monotone" dataKey="traffic" stroke="#00ff41" fillOpacity={1} fill="url(#colorTraffic)" strokeWidth={2} />
                          <Area type="monotone" dataKey="threats" stroke="#ef4444" fillOpacity={1} fill="url(#colorThreats)" strokeWidth={2} />
                        </AreaChart>
                      </ResponsiveContainer>
                    </div>
                  </div>

                  <div className="bg-[#0a0a0a] border border-white/10 rounded-2xl p-6">
                    <h3 className="font-bold text-lg mb-6">État du Réseau</h3>
                    <div className="space-y-6">
                      {networkStatus.map((item, idx) => (
                        <div key={idx} className="space-y-2">
                          <div className="flex items-center justify-between text-xs">
                            <span className="text-white/60">{item.name}</span>
                            <span className={cn("font-bold", item.color)}>{item.status}</span>
                          </div>
                          <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden">
                            <motion.div 
                              initial={{ width: 0 }}
                              animate={{ width: item.load }}
                              transition={{ duration: 1, delay: idx * 0.1 }}
                              className={cn("h-full rounded-full", item.color.replace('text-', 'bg-'))}
                            />
                          </div>
                          <div className="flex justify-end">
                            <span className="text-[10px] font-mono text-white/40">Charge: {item.load}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Bottom Section */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <div className="bg-[#0a0a0a] border border-white/10 rounded-2xl p-6">
                    <h3 className="font-bold text-lg mb-4 flex items-center gap-2">
                      <Terminal className="w-5 h-5 text-[#00ff41]" />
                      Logs de Sécurité Récents
                    </h3>
                    <div className="space-y-3 font-mono text-[11px]">
                      <LogEntry time="18:32:12" type="INFO" msg="Noyau MILYES_IA v9 : Analyse de souveraineté terminée." />
                      <LogEntry time="18:30:45" type="WARN" msg="Tentative d'accès non autorisé bloquée (IP: 192.168.1.42)" color="text-yellow-400" />
                      <LogEntry time="18:28:10" type="SUCCESS" msg="Mise à jour du pare-feu souverain effectuée." color="text-green-400" />
                      <LogEntry time="18:25:01" type="INFO" msg="Synchronisation des données chiffrées en cours..." />
                      <LogEntry time="18:22:15" type="ALERT" msg="Pic de trafic détecté sur le nœud de Montréal." color="text-red-400" />
                    </div>
                  </div>

                  <div className="bg-[#00ff41]/5 border border-[#00ff41]/20 rounded-2xl p-6 flex flex-col justify-center items-center text-center space-y-4">
                    <div className="w-16 h-16 bg-[#00ff41]/20 rounded-full flex items-center justify-center border border-[#00ff41]/40 animate-pulse">
                      <Shield className="w-8 h-8 text-[#00ff41]" />
                    </div>
                    <div>
                      <h4 className="font-bold text-xl glow-text">Protection Souveraine Active</h4>
                      <p className="text-sm text-white/60 mt-2 max-w-xs">
                        Votre infrastructure est orchestrée par le noyau MILYES_IA v9. Toutes les données sont sécurisées et restent sous votre contrôle total.
                      </p>
                    </div>
                    <button className="px-6 py-2 bg-[#00ff41] text-black font-bold rounded-lg hover:bg-[#00cc33] transition-colors text-sm">
                      Lancer un Scan Complet
                    </button>
                  </div>
                </div>
              </motion.div>
            )}

            {activeTab === 'kernel' && (
              <motion.div 
                key="kernel"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="h-full flex flex-col bg-[#0a0a0a] border border-white/10 rounded-2xl overflow-hidden"
              >
                <div className="p-6 border-b border-white/10 flex items-center justify-between bg-black/40">
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 bg-[#00ff41]/20 rounded-lg flex items-center justify-center border border-[#00ff41]/40">
                      <Cpu className="w-6 h-6 text-[#00ff41]" />
                    </div>
                    <div>
                      <h3 className="font-bold">Interface du Noyau MILYES_IA v9</h3>
                      <p className="text-[10px] text-white/40 font-mono uppercase tracking-widest">Orchestration IA Souveraine</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
                    <span className="text-[10px] font-bold text-green-500 uppercase">En Ligne</span>
                  </div>
                </div>

                <div 
                  ref={scrollRef}
                  className="flex-1 overflow-y-auto p-6 space-y-6 scrollbar-thin scrollbar-thumb-white/10"
                >
                  {kernelMessages.map((msg, idx) => (
                    <motion.div 
                      key={idx}
                      initial={{ opacity: 0, x: msg.role === 'user' ? 20 : -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      className={cn(
                        "flex gap-4 max-w-[80%]",
                        msg.role === 'user' ? "ml-auto flex-row-reverse" : ""
                      )}
                    >
                      <div className={cn(
                        "w-8 h-8 rounded-lg flex items-center justify-center shrink-0 border",
                        msg.role === 'user' ? "bg-blue-500/20 border-blue-500/40" : "bg-[#00ff41]/20 border-[#00ff41]/40"
                      )}>
                        {msg.role === 'user' ? <User className="w-4 h-4 text-blue-400" /> : <Cpu className="w-4 h-4 text-[#00ff41]" />}
                      </div>
                      <div className={cn(
                        "p-4 rounded-2xl text-sm leading-relaxed relative group/msg",
                        msg.role === 'user' ? "bg-blue-500/10 text-blue-100 rounded-tr-none" : "bg-white/5 text-white/90 rounded-tl-none border border-white/5"
                      )}>
                        {msg.text}
                        <button 
                          onClick={() => handleCopy(msg.text, idx)}
                          className={cn(
                            "absolute top-2 opacity-0 group-hover/msg:opacity-100 transition-opacity p-1.5 hover:bg-white/10 rounded-md",
                            msg.role === 'user' ? "right-full mr-2" : "left-full ml-2"
                          )}
                          title="Copier le message"
                        >
                          {copiedId === idx ? (
                            <Check className="w-3.5 h-3.5 text-green-500" />
                          ) : (
                            <Copy className="w-3.5 h-3.5 text-white/40" />
                          )}
                        </button>
                      </div>
                    </motion.div>
                  ))}
                  {isKernelLoading && (
                    <div className="flex gap-4 max-w-[80%]">
                      <div className="w-8 h-8 rounded-lg bg-[#00ff41]/20 border border-[#00ff41]/40 flex items-center justify-center">
                        <Loader2 className="w-4 h-4 text-[#00ff41] animate-spin" />
                      </div>
                      <div className="p-4 rounded-2xl bg-white/5 text-white/40 text-sm italic animate-pulse">
                        Le noyau MILYES_IA analyse votre requête...
                      </div>
                    </div>
                  )}
                </div>

                <form onSubmit={handleSendMessage} className="p-6 bg-black/40 border-t border-white/10">
                  <div className="relative">
                    <input 
                      type="text" 
                      value={inputMessage}
                      onChange={(e) => setInputMessage(e.target.value)}
                      placeholder="Envoyer une commande au noyau..." 
                      className="w-full bg-white/5 border border-white/10 rounded-xl py-4 pl-6 pr-16 text-sm focus:outline-none focus:border-[#00ff41]/50 transition-all font-mono"
                    />
                    <button 
                      type="submit"
                      disabled={!inputMessage.trim() || isKernelLoading}
                      className="absolute right-3 top-1/2 -translate-y-1/2 p-2 bg-[#00ff41] text-black rounded-lg hover:bg-[#00cc33] transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <Send className="w-5 h-5" />
                    </button>
                  </div>
                  <div className="mt-3 flex items-center gap-4 text-[10px] text-white/40 font-mono uppercase tracking-widest">
                    <span>Mode: Souverain</span>
                    <span>Chiffrement: AES-256-GCM</span>
                    <span>Noyau: v9.0.4</span>
                  </div>
                </form>
              </motion.div>
            )}

            {activeTab === 'network' && (
              <motion.div 
                key="network"
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.98 }}
                className="h-full flex flex-col space-y-6"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-2xl font-bold">Cartographie du Réseau Souverain</h3>
                    <p className="text-white/60 text-sm">Visualisation en temps réel des nœuds et du flux de données orchestré par MILYES_IA.</p>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="px-4 py-2 bg-[#00ff41]/10 border border-[#00ff41]/20 rounded-lg flex items-center gap-2">
                      <div className="w-2 h-2 bg-[#00ff41] rounded-full animate-pulse" />
                      <span className="text-xs font-bold text-[#00ff41] uppercase tracking-widest">Flux Actif</span>
                    </div>
                  </div>
                </div>

                <div className="flex-1 min-h-0">
                  <NetworkMap />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="bg-[#0a0a0a] border border-white/10 rounded-xl p-4 flex items-center gap-4">
                    <div className="p-2 bg-blue-500/20 rounded-lg">
                      <Globe className="w-5 h-5 text-blue-400" />
                    </div>
                    <div>
                      <p className="text-[10px] text-white/40 uppercase font-mono">Nœuds Actifs</p>
                      <p className="text-lg font-bold">12 / 12</p>
                    </div>
                  </div>
                  <div className="bg-[#0a0a0a] border border-white/10 rounded-xl p-4 flex items-center gap-4">
                    <div className="p-2 bg-green-500/20 rounded-lg">
                      <Zap className="w-5 h-5 text-green-400" />
                    </div>
                    <div>
                      <p className="text-[10px] text-white/40 uppercase font-mono">Bande Passante</p>
                      <p className="text-lg font-bold">842 Gbps</p>
                    </div>
                  </div>
                  <div className="bg-[#0a0a0a] border border-white/10 rounded-xl p-4 flex items-center gap-4">
                    <div className="p-2 bg-red-500/20 rounded-lg">
                      <AlertTriangle className="w-5 h-5 text-red-400" />
                    </div>
                    <div>
                      <p className="text-[10px] text-white/40 uppercase font-mono">Alertes Réseau</p>
                      <p className="text-lg font-bold">2 Critiques</p>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Footer */}
        <footer className="h-10 border-t border-white/10 bg-[#0a0a0a] flex items-center justify-between px-8 text-[10px] font-mono text-white/40 z-40">
          <div className="flex items-center gap-4">
            <span>© 2026 Souveraineté Numérique</span>
            <span className="w-1 h-1 bg-white/20 rounded-full" />
            <span>Fondé par Mohammed Ilyes Zoubirou</span>
          </div>
          <div className="flex items-center gap-4 uppercase tracking-widest">
            <span className="flex items-center gap-1">
              <div className="w-1.5 h-1.5 bg-green-500 rounded-full" />
              Système Sécurisé
            </span>
            <span className="flex items-center gap-1">
              <div className="w-1.5 h-1.5 bg-blue-500 rounded-full" />
              IA Souveraine
            </span>
          </div>
        </footer>
      </main>
    </div>
  );
}

function SidebarItem({ icon, label, active, onClick, isOpen }: { 
  icon: React.ReactNode, 
  label: string, 
  active: boolean, 
  onClick: () => void,
  isOpen: boolean
}) {
  return (
    <button 
      onClick={onClick}
      className={cn(
        "w-full flex items-center gap-4 p-3 rounded-xl transition-all relative group",
        active ? "bg-[#00ff41]/10 text-[#00ff41]" : "text-white/40 hover:bg-white/5 hover:text-white"
      )}
    >
      <div className={cn("shrink-0", active ? "glow-text" : "")}>
        {React.cloneElement(icon as React.ReactElement, { className: "w-5 h-5" })}
      </div>
      {isOpen && (
        <span className="text-sm font-medium whitespace-nowrap">{label}</span>
      )}
      {active && (
        <motion.div 
          layoutId="active-pill"
          className="absolute left-0 w-1 h-6 bg-[#00ff41] rounded-r-full"
        />
      )}
    </button>
  );
}

function StatCard({ title, value, change, icon, color }: { 
  title: string, 
  value: string, 
  change: string, 
  icon: React.ReactNode,
  color: 'red' | 'blue' | 'yellow' | 'green'
}) {
  const colorClasses = {
    red: 'bg-red-500/10 border-red-500/20',
    blue: 'bg-blue-500/10 border-blue-500/20',
    yellow: 'bg-yellow-500/10 border-yellow-500/20',
    green: 'bg-green-500/10 border-green-500/20',
  };

  return (
    <div className={cn("p-6 rounded-2xl border bg-[#0a0a0a] transition-all hover:bg-white/5", "border-white/10")}>
      <div className="flex items-center justify-between mb-4">
        <div className={cn("p-2 rounded-lg border", colorClasses[color])}>
          {icon}
        </div>
        <span className={cn(
          "text-[10px] font-bold px-2 py-0.5 rounded-full",
          change.startsWith('+') ? "bg-green-500/10 text-green-500" : "bg-white/10 text-white/60"
        )}>
          {change}
        </span>
      </div>
      <div className="space-y-1">
        <h4 className="text-white/40 text-xs font-medium uppercase tracking-wider">{title}</h4>
        <p className="text-2xl font-bold tracking-tight">{value}</p>
      </div>
    </div>
  );
}

function LogEntry({ time, type, msg, color = "text-white/60" }: { time: string, type: string, msg: string, color?: string }) {
  return (
    <div className="flex gap-3 border-b border-white/5 pb-2 last:border-0">
      <span className="text-white/20 shrink-0">[{time}]</span>
      <span className={cn("font-bold shrink-0 w-12", color)}>{type}</span>
      <span className="text-white/80 line-clamp-1">{msg}</span>
    </div>
  );
}

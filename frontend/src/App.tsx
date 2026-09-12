import { useState, useEffect } from 'react'
import {
  Shield,
  Zap,
  Flame,
  Coins,
  Brain,
  Dumbbell,
  HeartPulse,
  Compass,
  CheckCircle2,
  Plus,
  Sparkles,
  ShoppingBag,
  ScrollText,
  User,
  Activity
} from 'lucide-react'

export default function App() {
  const [activeTab, setActiveTab] = useState('dashboard')
  const [backendHealth, setBackendHealth] = useState<'checking' | 'online' | 'offline'>('checking')
  const [quests, setQuests] = useState([
    {
      id: '1',
      title: 'Master Python & FastAPI Architecture',
      description: 'Design and review the domain services and database models for Life RPG.',
      category: 'Coding',
      attribute: 'Intellect',
      difficulty: 'Medium',
      xpReward: 100,
      goldReward: 50,
      completed: false,
    },
    {
      id: '2',
      title: 'Morning Calisthenics & Strength Routine',
      description: 'Complete 3 rounds of pull-ups, push-ups, and core stabilization.',
      category: 'Gym',
      attribute: 'Strength',
      difficulty: 'Easy',
      xpReward: 50,
      goldReward: 20,
      completed: false,
    },
    {
      id: '3',
      title: 'Mindful Deep Meditation',
      description: '20 minutes of breath focus and mental clarity before deep work.',
      category: 'Mindfulness',
      attribute: 'Discipline',
      difficulty: 'Easy',
      xpReward: 50,
      goldReward: 20,
      completed: true,
    }
  ])

  // Character stats
  const [character, setCharacter] = useState({
    name: 'Aiden Swiftblade',
    title: 'Grand Architect',
    level: 12,
    currentXp: 1240,
    nextLevelXp: 1500,
    gold: 1250,
    streak: 7,
    attributes: {
      intellect: 42,
      strength: 38,
      health: 30,
      discipline: 45,
    }
  })

  // Check backend health on mount
  useEffect(() => {
    fetch('http://localhost:8000/api/health')
      .then(res => res.json())
      .then(() => setBackendHealth('online'))
      .catch(() => setBackendHealth('offline'))
  }, [])

  const handleCompleteQuest = (id: string) => {
    const quest = quests.find(q => q.id === id)
    if (!quest || quest.completed) return

    setQuests(prev =>
      prev.map(q => q.id === id ? { ...q, completed: true } : q)
    )

    // Simulate instant tactile game feedback
    setCharacter(prev => {
      const newXp = prev.currentXp + quest.xpReward
      const levelUp = newXp >= prev.nextLevelXp
      return {
        ...prev,
        currentXp: levelUp ? newXp - prev.nextLevelXp : newXp,
        level: levelUp ? prev.level + 1 : prev.level,
        gold: prev.gold + quest.goldReward,
      }
    })
  }

  const xpPercentage = Math.min(100, Math.round((character.currentXp / character.nextLevelXp) * 100))

  return (
    <div className="flex h-screen w-full overflow-hidden bg-[#0b0e14] text-slate-100 font-sans">
      {/* Sidebar Navigation */}
      <aside className="hidden md:flex md:w-64 flex-col border-r border-slate-800/80 bg-[#0f141f]/90 backdrop-blur-md p-4">
        {/* Logo */}
        <div className="flex items-center gap-3 px-3 py-4 mb-4 border-b border-slate-800">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-500 to-amber-700 flex items-center justify-center shadow-glow-gold">
            <Shield className="w-6 h-6 text-black" />
          </div>
          <div>
            <h1 className="font-rpg font-bold tracking-wider text-xl text-amber-400">LIFE RPG</h1>
            <p className="text-xs text-slate-400 tracking-widest uppercase">Productivity Realm</p>
          </div>
        </div>

        {/* Nav Links */}
        <nav className="flex-1 space-y-1">
          {[
            { id: 'dashboard', label: 'Command Deck', icon: Compass },
            { id: 'quests', label: 'Quest Log', icon: ScrollText },
            { id: 'character', label: 'Hero Sheet', icon: User },
            { id: 'shop', label: 'Bazaar & Gear', icon: ShoppingBag },
            { id: 'history', label: 'Chronicle Log', icon: Activity },
          ].map(item => {
            const Icon = item.icon
            const active = activeTab === item.id
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all ${
                  active
                    ? 'bg-amber-500/10 text-amber-400 border border-amber-500/30 shadow-sm'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
                }`}
              >
                <Icon className={`w-4 h-4 ${active ? 'text-amber-400' : 'text-slate-400'}`} />
                {item.label}
              </button>
            )
          })}
        </nav>

        {/* Backend Connectivity Status */}
        <div className="p-3 rounded-lg bg-slate-900/80 border border-slate-800 text-xs">
          <div className="flex items-center justify-between mb-1">
            <span className="text-slate-400">API Gateway:</span>
            <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold uppercase ${
              backendHealth === 'online'
                ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                : backendHealth === 'checking'
                ? 'bg-amber-500/20 text-amber-400'
                : 'bg-rose-500/20 text-rose-400 border border-rose-500/30'
            }`}>
              {backendHealth}
            </span>
          </div>
          <p className="text-[11px] text-slate-500">FastAPI on :8000</p>
        </div>
      </aside>

      {/* Main Experience Arena */}
      <main className="flex-1 flex flex-col min-w-0 overflow-y-auto">
        {/* Top Header Bar */}
        <header className="sticky top-0 z-20 flex items-center justify-between px-6 py-4 bg-[#0d121c]/80 backdrop-blur-md border-b border-slate-800">
          <div className="flex items-center gap-4">
            <div className="md:hidden w-8 h-8 rounded-lg bg-amber-500/20 flex items-center justify-center">
              <Shield className="w-5 h-5 text-amber-400" />
            </div>
            <div>
              <h2 className="font-semibold text-lg text-slate-100 flex items-center gap-2">
                Welcome, {character.name}
                <span className="text-xs px-2 py-0.5 rounded bg-amber-500/10 text-amber-400 border border-amber-500/30">
                  {character.title}
                </span>
              </h2>
            </div>
          </div>

          {/* Quick Stat Badges */}
          <div className="flex items-center gap-4">
            {/* Streak Counter */}
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-gradient-to-r from-orange-950/40 to-red-950/40 border border-orange-500/30">
              <Flame className="w-4 h-4 text-orange-400 animate-pulse" />
              <span className="font-bold text-orange-300 text-sm tracking-wide">
                {character.streak} DAY STREAK
              </span>
            </div>

            {/* Gold Balance */}
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-amber-950/40 border border-amber-500/40 shadow-glow-gold">
              <Coins className="w-4 h-4 text-amber-400" />
              <span className="font-bold text-amber-300 text-sm tracking-wide font-mono">
                {character.gold.toLocaleString()} GOLD
              </span>
            </div>
          </div>
        </header>

        {/* Dashboard Grid */}
        <div className="p-6 space-y-6 max-w-7xl mx-auto w-full">
          {/* Hero Progression Banner */}
          <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-slate-900 via-[#131b2c] to-slate-900 border border-slate-800 p-6 shadow-2xl">
            <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
              {/* Level & XP Overview */}
              <div className="flex-1 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <span className="px-3 py-1 rounded-md bg-purple-500/20 text-purple-300 border border-purple-500/40 font-bold font-rpg tracking-wider text-sm">
                      LEVEL {character.level}
                    </span>
                    <span className="text-slate-400 text-xs uppercase tracking-wider">
                      Ascension Progress
                    </span>
                  </div>
                  <span className="font-mono text-xs text-purple-300 font-semibold">
                    {character.currentXp} / {character.nextLevelXp} XP ({xpPercentage}%)
                  </span>
                </div>

                {/* Progress Bar with Glowing Head */}
                <div className="relative h-4 w-full rounded-full bg-slate-800/80 overflow-hidden border border-slate-700/50">
                  <div
                    className="h-full bg-gradient-to-r from-purple-600 via-indigo-500 to-amber-400 rounded-full transition-all duration-500 ease-out shadow-glow-purple"
                    style={{ width: `${xpPercentage}%` }}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Attributes & Stats Row */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { name: 'Intellect', val: character.attributes.intellect, icon: Brain, color: 'text-blue-400', border: 'border-blue-500/30', bg: 'bg-blue-950/20' },
              { name: 'Strength', val: character.attributes.strength, icon: Dumbbell, color: 'text-red-400', border: 'border-red-500/30', bg: 'bg-red-950/20' },
              { name: 'Health', val: character.attributes.health, icon: HeartPulse, color: 'text-emerald-400', border: 'border-emerald-500/30', bg: 'bg-emerald-950/20' },
              { name: 'Discipline', val: character.attributes.discipline, icon: Zap, color: 'text-orange-400', border: 'border-orange-500/30', bg: 'bg-orange-950/20' },
            ].map(stat => {
              const Icon = stat.icon
              return (
                <div key={stat.name} className={`p-4 rounded-xl ${stat.bg} border ${stat.border} flex items-center justify-between`}>
                  <div>
                    <p className="text-xs uppercase tracking-wider text-slate-400 font-medium">{stat.name}</p>
                    <p className="text-2xl font-bold font-mono text-slate-100 mt-1">{stat.val}</p>
                  </div>
                  <div className={`p-2.5 rounded-lg bg-slate-900/60 ${stat.color}`}>
                    <Icon className="w-5 h-5" />
                  </div>
                </div>
              )
            })}
          </div>

          {/* Quests Section */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-semibold text-slate-100 flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-amber-400" />
                  Today's Active Quests
                </h3>
                <p className="text-xs text-slate-400">Complete daily objectives to earn XP, Gold, and power up attributes.</p>
              </div>
              <button className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-black font-semibold text-xs transition-all shadow-glow-gold">
                <Plus className="w-4 h-4" />
                Forge New Quest
              </button>
            </div>

            <div className="grid gap-3">
              {quests.map(quest => (
                <div
                  key={quest.id}
                  className={`p-4 rounded-xl border transition-all ${
                    quest.completed
                      ? 'bg-slate-900/40 border-slate-800 opacity-60'
                      : 'bg-slate-900/90 border-slate-700/60 hover:border-amber-500/40 shadow-lg'
                  }`}
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className={`text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded ${
                          quest.difficulty === 'Medium'
                            ? 'bg-blue-500/20 text-blue-400 border border-blue-500/30'
                            : 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                        }`}>
                          {quest.difficulty}
                        </span>
                        <span className="text-xs text-slate-400">• {quest.category} ({quest.attribute})</span>
                      </div>
                      <h4 className={`text-base font-medium ${quest.completed ? 'line-through text-slate-400' : 'text-slate-100'}`}>
                        {quest.title}
                      </h4>
                      <p className="text-xs text-slate-400">{quest.description}</p>
                    </div>

                    <div className="flex items-center gap-3 self-end sm:self-center">
                      <div className="flex items-center gap-2 text-xs font-mono">
                        <span className="text-purple-400 font-semibold">+{quest.xpReward} XP</span>
                        <span className="text-amber-400 font-semibold">+{quest.goldReward} Gold</span>
                      </div>
                      <button
                        onClick={() => handleCompleteQuest(quest.id)}
                        disabled={quest.completed}
                        className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                          quest.completed
                            ? 'bg-slate-800 text-slate-500 cursor-not-allowed'
                            : 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-md hover:shadow-emerald-500/20'
                        }`}
                      >
                        <CheckCircle2 className="w-4 h-4" />
                        {quest.completed ? 'Completed' : 'Complete'}
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}

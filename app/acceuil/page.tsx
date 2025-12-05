"use client";

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { BookOpen, Plus, Calendar, TrendingUp, Heart, Smile, CloudRain, Sun, Moon, Search, Settings, LogOut, Edit3, Lock, Clock, X, Delete, Trash2 } from 'lucide-react';
import axios from "axios";

export default function Dashboard() {
  const [searchQuery, setSearchQuery] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  
  // États du formulaire nouvelle entrée
  const [newTitle, setNewTitle] = useState('');
  const [newMood, setNewMood] = useState('happy');
  const [newContent, setNewContent] = useState('');

  // État pour les données utilisateur
  const [user, setUser] = useState(null);

  // État pour l'entrée en édition
  const [editingEntry, setEditingEntry] = useState(null);

  // État pour le modal de lecture
  const [isReadModalOpen, setIsReadModalOpen] = useState(false);
  const [selectedEntry, setSelectedEntry] = useState(null);

  // Données exemple pour les entrées (à remplacer par un fetch si besoin)
  const [recentEntries, setRecentEntries] = useState([]);

  const stats = [
    { icon: Calendar, label: "Entrées ce mois", value: "12", color: "from-rose-400 to-pink-500" },
    { icon: TrendingUp, label: "Série en cours", value: `12 jours`, color: "from-amber-400 to-orange-500" },
    { icon: Heart, label: "Total d'entrées", color: "from-purple-400 to-indigo-500" }
  ];

  const moodIcons = {
    happy: Sun,
    calm: Moon,
    thoughtful: CloudRain,
    energetic: Smile
  };

  const moodOptions = [
    { value: 'happy', label: 'Heureux', icon: Sun, color: 'from-yellow-400 to-orange-400' },
    { value: 'calm', label: 'Calme', icon: Moon, color: 'from-blue-400 to-cyan-400' },
    { value: 'thoughtful', label: 'Pensif', icon: CloudRain, color: 'from-purple-400 to-pink-400' },
    { value: 'energetic', label: 'Énergique', icon: Smile, color: 'from-green-400 to-emerald-400' },
  ];

  // Méthode de filtrage
  const filteredEntries = recentEntries.filter((entry) =>
    entry.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    entry.preview.toLowerCase().includes(searchQuery.toLowerCase()) ||
    entry.content.toLowerCase().includes(searchQuery.toLowerCase())
  );
const recentFilteredEntries = filteredEntries.slice(0, 4);
  const handleNewEntry = async () => {
    if (!newTitle.trim() || !newContent.trim()) return;

    const now = new Date();
    const dateStr = `Aujourd'hui, ${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`;

    const moodData = moodOptions.find((m) => m.value === newMood)!;

    const newEntry = {
      date: dateStr,
      mood: newMood,
      title: newTitle,
      content: newContent,
      preview:
        newContent.slice(0, 100) +
        (newContent.length > 100 ? '...' : ''),
      color: moodData.color,
    };

    console.log('🟦 Objet envoyé :', newEntry);

    try {
      console.log('📤 Envoi vers le backend...');

      const token = localStorage.getItem("token");

      const response = await axios.post(
        "http://127.0.0.1:8000/api/entries",
        newEntry,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            Accept: "application/json",
          },
        }
      );

      console.log("✔️ Envoi réussi :", response.data);

      // Refresh des entrées depuis le serveur
      await fetchRecentEntries();

      // Reset
      setIsModalOpen(false);
      setNewTitle("");
      setNewContent("");
      setNewMood("happy");
      setEditingEntry(null);
    } catch (error) {
      console.error("❌ Erreur lors de l’envoi :", error);
    }
  };

  const handleUpdateEntry = async () => {
    if (!newTitle.trim() || !newContent.trim()) return;

    const moodData = moodOptions.find((m) => m.value === newMood)!;

    const updatedEntry = {
      date: editingEntry.date,
      mood: newMood,
      title: newTitle,
      content: newContent,
      preview:
        newContent.slice(0, 100) +
        (newContent.length > 100 ? '...' : ''),
      color: moodData.color,
    };

    console.log('🟦 Objet mis à jour :', updatedEntry);

    try {
      console.log('📤 Mise à jour vers le backend...');

      const token = localStorage.getItem("token");

      const response = await axios.put(
        `http://127.0.0.1:8000/api/entries/${editingEntry.id}`,
        updatedEntry,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            Accept: "application/json",
          },
        }
      );

      console.log("✔️ Mise à jour réussie :", response.data);

      // Refresh des entrées depuis le serveur
      await fetchRecentEntries();

      // Reset
      setIsModalOpen(false);
      setNewTitle("");
      setNewContent("");
      setNewMood("happy");
      setEditingEntry(null);
    } catch (error) {
      console.error("❌ Erreur lors de la mise à jour :", error);
    }
  };

  const handleEditClick = async (entry) => {
    // Si verrouillé, demander le code et vérifier
    if (entry.locked) {
      const code = prompt('Entrez le code pour déverrouiller l\'entrée :');
      if (!code) {
        alert('Code requis pour modifier.');
        return;
      }

      try {
        const token = localStorage.getItem("token");
        const response = await axios.post(
          `http://127.0.0.1:8000/api/entries/${entry.id}/verify-lock`,
          { code },
          {
            headers: {
              Authorization: `Bearer ${token}`,
              Accept: "application/json",
            },
          }
        );

        if (!response.data.valid) {
          alert('Code incorrect. Modification annulée.');
          return;
        }
      } catch (error) {
        console.error("❌ Erreur lors de la vérification du code :", error);
        alert('Code incorrect. Modification annulée.');
        return;
      }
    }

    setNewTitle(entry.title);
    setNewMood(entry.mood);
    setNewContent(entry.content);
    setEditingEntry(entry);
    setIsModalOpen(true);
  };

  const handleToggleLock = async (entry) => {
    const currentLocked = entry.locked || false;
    const newLocked = !currentLocked;

    let payload = { locked: newLocked };

    // Si on verrouille (newLocked = true), demander un code
    if (newLocked) {
      const code = prompt('Entrez un code pour verrouiller cette entrée (facultatif, mais recommandé pour la déverrouiller plus tard) :');
      if (code) {
        payload.lock_code = code; // Envoyer le code au backend pour stockage
      }
    }

    try {
      const token = localStorage.getItem("token");

      const response = await axios.put(
        `http://127.0.0.1:8000/api/entries/${entry.id}/toggle-lock`,
        payload,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            Accept: "application/json",
          },
        }
      );

      console.log("✔️ Verrouillage mis à jour :", response.data);

      // Refresh des entrées depuis le serveur
      await fetchRecentEntries();
    } catch (error) {
      console.error("❌ Erreur lors du verrouillage :", error);
    }
  };

  const deletClick = async (entry) => {
    if (!confirm('Êtes-vous sûr de vouloir supprimer cette entrée ?')) return;

    try {
      const token = localStorage.getItem("token");
      const response = await axios.delete(
        `http://127.0.0.1:8000/api/entries/${entry.id}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            Accept: "application/json",
          },
        }
      );

      console.log("✔️ Suppression réussie :", response.data);

      // Refresh des entrées après suppression
      await fetchRecentEntries();
    } catch (error) {
      console.error("❌ Erreur lors de la suppression :", error);
      alert('Erreur lors de la suppression.');
    }
  }

  const handleReadMore = async (entry) => {
    // Si verrouillé, demander le code et vérifier
    if (entry.locked) {
      const code = prompt('Entrez le code pour déverrouiller l\'entrée :');
      if (!code) {
        alert('Code requis pour lire.');
        return;
      }

      try {
        const token = localStorage.getItem("token");
        const response = await axios.post(
          `http://127.0.0.1:8000/api/entries/${entry.id}/verify-lock`,
          { code },
          {
            headers: {
              Authorization: `Bearer ${token}`,
              Accept: "application/json",
            },
          }
        );

        if (!response.data.valid) {
          alert('Code incorrect. Lecture annulée.');
          return;
        }
      } catch (error) {
        console.error("❌ Erreur lors de la vérification du code :", error);
        alert('Code incorrect. Lecture annulée.');
        return;
      }
    }

    setSelectedEntry(entry);
    setIsReadModalOpen(true);
  };

  // Fonction pour fetcher les données utilisateur
  const fetchUserData = async () => {
    try {
      const token = localStorage.getItem("token");

      console.log("Token utilisé :", token);

      const response = await axios.get(
        "http://127.0.0.1:8000/api/users",
        {
          headers: {
            Authorization: `Bearer ${token}`,
            Accept: "application/json",
          },
        }
      );

      console.log("📥 Données utilisateur récupérées :", response.data);
      
      // Stocke l'utilisateur (ajustez si la structure diffère)
      setUser(response.data.user || response.data);
    } catch (error) {
      console.error("❌ Erreur lors de la récupération des données utilisateur :", error);
    }
  };

const DeleteFetch = async () => {
  try {
    const token = localStorage.getItem("token");

    const response = await axios.get(
      "http://127.0.0.1:8000/api/logout",
      {
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: "application/json",
        },
      }
    );

    console.log("Déconnecté !");
    localStorage.removeItem("token");
    window.location.href = "/"; // redirection côté front

  } catch (error) {
    console.error("suppression impossible", error);
  }
};



  const fetchRecentEntries = async () => {
    try {
      const token = localStorage.getItem("token");

      console.log("Token utilisé :", token);

      const response = await axios.get(
         "http://127.0.0.1:8000/api/entries",
        {
          headers: {
            Authorization: `Bearer ${token}`,
            Accept: "application/json",
          },
        }
      );

      console.log("📥 Données entrées récupérées :", response.data);

      // Stocke les entrées (ajustez si la structure diffère)
      if (Array.isArray(response.data)) {
        setRecentEntries(response.data);
      } else if (response.data?.entries && Array.isArray(response.data.entries)) {
        setRecentEntries(response.data.entries);
      } else {
        setRecentEntries([]);
      }
    } catch (error) {
      console.error("❌ Erreur lors de la récupération des données entrées :", error);
      setRecentEntries([]);
    }
  }
  useEffect(() => {
    const urlToken = new URLSearchParams(window.location.search).get("token");

    if (urlToken) {
      localStorage.setItem("token", urlToken);
      console.log("TOKEN STOCKÉ :", urlToken);
      window.history.replaceState({}, "", "/acceuil");
      fetchUserData();
      fetchRecentEntries();
    } else {
      const storedToken = localStorage.getItem("token");
      if (storedToken) {
        fetchUserData();
        fetchRecentEntries()

      } else {
        console.log("⚠ Aucun token disponible");
      }
    }
  }, []);

  return (
    <>
      <div className="min-h-screen bg-gradient-to-br from-rose-50 via-amber-50 to-orange-50">
        {/* Header */}
        <header className="bg-white/80 backdrop-blur-lg border-b border-white/20 sticky top-0 z-50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="bg-gradient-to-br from-rose-400 to-orange-400 p-2 rounded-xl">
                  <BookOpen className="text-white" size={24} />
                </div>
                <h1 className="text-2xl font-bold bg-gradient-to-r from-rose-600 to-orange-600 bg-clip-text text-transparent">
                  Mon Journal
                </h1>
              </div>

              <div className="flex items-center gap-4">
                <div className="hidden md:flex items-center bg-white rounded-xl px-4 py-2 shadow-sm border border-gray-200">
                  <Search className="text-gray-400" size={20} />
                  <input
                    type="text"
                    placeholder="Rechercher..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="ml-2 bg-transparent border-none outline-none text-sm w-48"
                  />
                </div>

                <div className="flex items-center gap-3">
                  {/* <button className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
                    <Settings className="text-gray-600" size={20} />
                  </button> */}
                  <div className="flex items-center gap-2 bg-white rounded-xl px-3 py-2 shadow-sm border border-gray-200">
                    {user?.avatar_url && (
                      <img 
                        src={user.avatar_url} 
                        alt={user?.name || "Utilisateur"} 
                        className="w-8 h-8 rounded-full object-cover" 
                      />
                    )}
                    <span className="hidden sm:block font-medium text-gray-700">
                      {user?.name || "Chargement..."}
                    </span>
                    {/* {user?.email && (
                      <span className="hidden lg:block text-xs text-gray-500 ml-1">
                        ({user.email})
                      </span>
                    )} */}
                  </div>
                  <button 
                  onClick={DeleteFetch}
                  className="p-2 hover:bg-gray-100 rounded-lg transition-colors text-gray-600">
                    <LogOut size={20} />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </header>

        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="mb-8">
            <h2 className="text-3xl font-bold text-gray-800 mb-2">
              Bonjour {user?.name || "Utilisateur"} ! 👋
            </h2>
            <p className="text-gray-600">
              {/* {user?.email ? `Connecté en tant que ${user.name}` : "Prêt·e à capturer vos moments aujourd'hui ?"} */}
            </p>
          </div>

          {/* <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            {stats.map((stat, index) => {
              const Icon = stat.icon;
              return (
                <div key={index} className="bg-white/80 backdrop-blur-lg rounded-2xl p-6 shadow-lg border border-white/20 hover:scale-105 transition-transform cursor-pointer">
                  <div className={`bg-gradient-to-br ${stat.color} w-12 h-12 rounded-xl flex items-center justify-center mb-4`}>
                    <Icon className="text-white" size={24} />
                  </div>
                  <p className="text-gray-600 text-sm mb-1">{stat.label}</p>
                  <p className="text-3xl font-bold text-gray-800">{stat.value}</p>
                </div>
              );
            })}
          </div> */}

          {/* Bouton nouvelle entrée */}
          <button
            onClick={() => setIsModalOpen(true)}
            className="w-full mb-8 bg-gradient-to-r from-rose-500 to-orange-500 hover:from-rose-600 hover:to-orange-600 text-white font-semibold py-4 px-6 rounded-2xl shadow-xl hover:shadow-2xl transition-all duration-300 flex items-center justify-center gap-3 group"
          >
            <Plus className="group-hover:rotate-90 transition-transform" size={24} />
            <span className="text-lg">Nouvelle entrée</span>
          </button>

          {/* Entrées récentes */}
          <div>
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-2xl font-bold text-gray-800">Entrées récentes</h3>
              <Link 
              href='/tout'
               className="text-rose-600 hover:text-rose-700 font-medium text-sm flex items-center gap-1">
                
                Voir tout <TrendingUp size={16} />
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {recentFilteredEntries.length === 0 ? (
                <div className="col-span-full text-center py-8 text-gray-500">
                  {searchQuery ? `Aucune entrée trouvée pour "${searchQuery}".` : "Aucune entrée pour le moment. Créez-en une nouvelle !"}
                </div>
              ) : (
                recentFilteredEntries.map((entry) => {
                  const MoodIcon = moodIcons[entry.mood];
                  return (
                    <div key={entry.id} className="bg-white/80 backdrop-blur-lg rounded-2xl p-6 shadow-lg border border-white/20 hover:shadow-xl transition-all duration-300 cursor-pointer group">
                      <div className="flex items-start justify-between mb-4">
                        <div className={`bg-gradient-to-br ${entry.color} p-2 rounded-lg`}>
                          <MoodIcon className="text-white" size={20} />
                        </div>
                        <div className="flex gap-2">
                          <button 
                            onClick={(e) => { e.stopPropagation(); handleEditClick(entry); }}
                            className="p-2 hover:bg-gray-100 rounded-lg transition-colors opacity-0 group-hover:opacity-100"
                          >
                            <Edit3 className="text-gray-600" size={16} />
                          </button>
                          <button 
                          onClick={(e) => {e.stopPropagation(); deletClick(entry)}}
                          className='p-2 hover:bg-gray-100 rounded-lg transition-colors opacity-0 group-hover:opacity-100'>
                            <Trash2 className="text-gray-600" size={16}/>
                          </button>
                          <button 
                            onClick={(e) => { e.stopPropagation(); handleToggleLock(entry); }}
                            className="p-2 hover:bg-gray-100 rounded-lg transition-colors opacity-0 group-hover:opacity-100"
                          >
                            <Lock className="text-gray-600" size={16} />
                          </button>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 text-sm text-gray-500 mb-3">
                        <Clock size={14} />
                        <span>{entry.date}</span>
                      </div>

                      <h4 className="text-xl font-bold text-gray-800 mb-2 group-hover:text-rose-600 transition-colors">
                        {entry.title}
                      </h4>
                      <p className="text-gray-600 line-clamp-3">{entry.preview}</p>

                      <div className="mt-4 pt-4 border-t border-gray-100">
                        <button 
                          onClick={(e) => { e.stopPropagation(); handleReadMore(entry); }}
                          className="text-rose-600 hover:text-rose-700 font-medium text-sm flex items-center gap-1"
                        >
                          Lire la suite <span className="group-hover:translate-x-1 transition-transform">→</span>
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          <div className="mt-12 bg-gradient-to-r from-rose-400 to-orange-400 rounded-2xl p-8 text-white text-center shadow-xl">
            <p className="text-xl font-medium mb-2">"Chaque jour est une page blanche"</p>
            <p className="text-white/80">Continuez à écrire votre histoire, un jour à la fois ✨</p>
          </div>
        </main>
      </div>

      {/* Modal Nouvelle entrée */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-3xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between p-6 border-b border-gray-200">
              <h2 className="text-2xl font-bold text-gray-800">
                {editingEntry ? "Modifier l'entrée" : "Nouvelle entrée"}
              </h2>
              <button
                onClick={() => {
                  setIsModalOpen(false);
                  setEditingEntry(null);
                  setNewTitle("");
                  setNewContent("");
                  setNewMood("happy");
                }}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <X size={24} className="text-gray-600" />
              </button>
            </div>

            <div className="p-6 space-y-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Titre</label>
                <input
                  type="text"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="Donnez un titre à votre journée..."
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-rose-500 focus:border-transparent outline-none transition"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-3">Comment vous sentez-vous ?</label>
                <div className="grid grid-cols-4 gap-4">
                  {moodOptions.map((mood) => {
                    const Icon = mood.icon;
                    return (
                      <button
                        key={mood.value}
                        onClick={() => setNewMood(mood.value)}
                        className={`p-4 rounded-xl border-2 transition-all ${
                          newMood === mood.value
                            ? 'border-rose-500 bg-rose-50 shadow-lg'
                            : 'border-gray-200 hover:border-gray-300'
                        }`}
                      >
                        <div className={`bg-gradient-to-br ${mood.color} w-12 h-12 rounded-lg flex items-center justify-center mx-auto mb-2`}>
                          <Icon className="text-white" size={28} />
                        </div>
                        <span className="text-sm font-medium text-gray-700">{mood.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Votre récit</label>
                <textarea
                  value={newContent}
                  onChange={(e) => setNewContent(e.target.value)}
                  rows={8}
                  placeholder="Racontez votre journée, vos pensées, vos émotions..."
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-rose-500 focus:border-transparent outline-none transition resize-none"
                />
              </div>

              <div className="flex gap-3 justify-end pt-4">
                <button
                  onClick={() => {
                    setIsModalOpen(false);
                    setEditingEntry(null);
                    setNewTitle("");
                    setNewContent("");
                    setNewMood("happy");
                  }}
                  className="px-6 py-3 bg-gray-100 hover:bg-gray-200 text-gray-700 font-medium rounded-xl transition"
                >
                  Annuler
                </button>
                <button
                  onClick={editingEntry ? handleUpdateEntry : handleNewEntry}
                  disabled={!newTitle.trim() || !newContent.trim()}
                  className="px-8 py-3 bg-gradient-to-r from-rose-500 to-orange-500 hover:from-rose-600 hover:to-orange-600 text-white font-medium rounded-xl shadow-lg hover:shadow-xl transition disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {editingEntry ? "Modifier l'entrée" : "Enregistrer l'entrée"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modal Lecture complète */}
      {isReadModalOpen && selectedEntry && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-3xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
            <div className="flex items-start justify-between p-6 border-b border-gray-200">
              <div className="flex items-center gap-3">
                <div className={`bg-gradient-to-br ${selectedEntry.color} p-2 rounded-lg`}>
                  {(() => {
                    const MoodIconComponent = moodIcons[selectedEntry.mood];
                    return MoodIconComponent ? <MoodIconComponent className="text-white" size={24} /> : null;
                  })()}
                </div>
                <div>
                  <h2 className="text-2xl font-bold text-gray-800">{selectedEntry.title}</h2>
                  <p className="text-sm text-gray-500">{selectedEntry.date}</p>
                </div>
              </div>
              <button
                onClick={() => {
                  setIsReadModalOpen(false);
                  setSelectedEntry(null);
                }}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <X size={24} className="text-gray-600" />
              </button>
            </div>

            <div className="p-6 space-y-6">
              <div className="prose max-w-none">
                <p className="whitespace-pre-wrap text-gray-800 leading-relaxed">{selectedEntry.content}</p>
              </div>

              <div className="flex gap-3 justify-end pt-4">
                <button
                  onClick={() => {
                    setIsReadModalOpen(false);
                    setSelectedEntry(null);
                    handleEditClick(selectedEntry);
                  }}
                  className="px-6 py-3 bg-rose-500 hover:bg-rose-600 text-white font-medium rounded-xl transition"
                >
                  Modifier
                </button>
                <button
                  onClick={() => {
                    setIsReadModalOpen(false);
                    setSelectedEntry(null);
                  }}
                  className="px-6 py-3 bg-gray-100 hover:bg-gray-200 text-gray-700 font-medium rounded-xl transition"
                >
                  Fermer
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
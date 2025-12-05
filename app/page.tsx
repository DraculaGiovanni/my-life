"use client";

import { useState, useEffect } from 'react';
import Image from 'next/image';
import { BookOpen, Lock, Sparkles, Heart, Pen } from 'lucide-react';

export default function Home() {
  const [currentSlide, setCurrentSlide] = useState(0);
  
  const slides = [
    {
      image: "https://images.unsplash.com/photo-1506784983877-45594efa4cbe?w=800&h=600&fit=crop",
      title: "Capturez vos moments précieux",
      icon: Heart
    },
    {
      image: "https://images.unsplash.com/photo-1455390582262-044cdead277a?w=800&h=600&fit=crop",
      title: "Écrivez votre histoire",
      icon: Pen
    },
    {
      image: "https://images.unsplash.com/photo-1481627834876-b7833e8f5570?w=800&h=600&fit=crop",
      title: "Vos souvenirs en sécurité",
      icon: Lock
    }
  ];

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % slides.length);
    }, 4000);
    return () => clearInterval(timer);
  }, []);

  const handleGoogleLogin = () => {
    
   window.location.href = "http://127.0.0.1:8000/auth/google";
    // Ici vous intégrerez NextAuth ou Firebase Auth
    console.log("Connexion avec Google");
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-rose-50 via-amber-50 to-orange-50 flex items-center justify-center p-4">
      {/* Particules décoratives */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <Sparkles className="absolute top-20 left-20 text-rose-300 opacity-40 animate-pulse" size={24} />
        <Sparkles className="absolute top-40 right-32 text-amber-300 opacity-30 animate-pulse delay-100" size={20} />
        <Sparkles className="absolute bottom-32 left-40 text-orange-300 opacity-40 animate-pulse delay-200" size={28} />
      </div>

      <div className="max-w-6xl w-full grid md:grid-cols-2 gap-8 items-center relative z-10">
        {/* Carrousel à gauche */}
        <div className="hidden md:block">
          <div className="relative h-[500px] rounded-3xl overflow-hidden shadow-2xl">
            {slides.map((slide, index) => {
              const Icon = slide.icon;
              return (
                <div
                  key={index}
                  className={`absolute inset-0 transition-all duration-700 ${
                    index === currentSlide 
                      ? 'opacity-100 scale-100' 
                      : 'opacity-0 scale-95'
                  }`}
                >
                  <img
                    src={slide.image}
                    alt={slide.title}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
                  <div className="absolute bottom-0 left-0 right-0 p-8 text-white">
                    <Icon className="mb-3" size={32} />
                    <h3 className="text-3xl font-bold">{slide.title}</h3>
                  </div>
                </div>
              );
            })}
            
            {/* Indicateurs */}
            <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex gap-2 z-10">
              {slides.map((_, index) => (
                <button
                  key={index}
                  onClick={() => setCurrentSlide(index)}
                  className={`w-2 h-2 rounded-full transition-all ${
                    index === currentSlide 
                      ? 'bg-white w-8' 
                      : 'bg-white/50'
                  }`}
                />
              ))}
            </div>
          </div>
        </div>

        {/* Formulaire de connexion à droite */}
        <div className="bg-white/80 backdrop-blur-lg rounded-3xl shadow-2xl p-8 md:p-12 border border-white/20">
          <div className="flex items-center justify-center mb-8">
            <div className="bg-gradient-to-br from-rose-400 to-orange-400 p-4 rounded-2xl shadow-lg">
              <BookOpen className="text-white" size={40} />
            </div>
          </div>

          <h1 className="text-4xl font-bold text-center mb-3 bg-gradient-to-r from-rose-600 to-orange-600 bg-clip-text text-transparent">
            Mon Journal
          </h1>
          <p className="text-center text-gray-600 mb-8">
            Votre espace personnel pour capturer vos pensées et souvenirs
          </p>

          {/* Bouton Google */}
          <button
            onClick={handleGoogleLogin}
            className="w-full bg-white hover:bg-gray-50 text-gray-800 font-semibold py-4 px-6 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 flex items-center justify-center gap-3 border border-gray-200 group"
          >
            <svg className="w-6 h-6" viewBox="0 0 24 24">
              <path
                fill="#4285F4"
                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
              />
              <path
                fill="#34A853"
                d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
              />
              <path
                fill="#FBBC05"
                d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
              />
              <path
                fill="#EA4335"
                d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
              />
            </svg>
            <span className="group-hover:scale-105 transition-transform">
              Continuer avec Google
            </span>
          </button>

          <div className="mt-8 text-center text-sm text-gray-500">
            <p>
              En vous connectant, vous acceptez nos{' '}
              <a href="#" className="text-rose-600 hover:text-rose-700 underline">
                conditions d'utilisation
              </a>
            </p>
          </div>

          {/* Fonctionnalités */}
          <div className="mt-10 grid grid-cols-3 gap-4 text-center">
            <div className="group cursor-pointer">
              <div className="bg-gradient-to-br from-rose-100 to-rose-200 rounded-xl p-3 mb-2 group-hover:scale-110 transition-transform">
                <Lock className="text-rose-600 mx-auto" size={24} />
              </div>
              <p className="text-xs text-gray-600 font-medium">Privé</p>
            </div>
            <div className="group cursor-pointer">
              <div className="bg-gradient-to-br from-amber-100 to-amber-200 rounded-xl p-3 mb-2 group-hover:scale-110 transition-transform">
                <Heart className="text-amber-600 mx-auto" size={24} />
              </div>
              <p className="text-xs text-gray-600 font-medium">Simple</p>
            </div>
            <div className="group cursor-pointer">
              <div className="bg-gradient-to-br from-orange-100 to-orange-200 rounded-xl p-3 mb-2 group-hover:scale-110 transition-transform">
                <Sparkles className="text-orange-600 mx-auto" size={24} />
              </div>
              <p className="text-xs text-gray-600 font-medium">Magique</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
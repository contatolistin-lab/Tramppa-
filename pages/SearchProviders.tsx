
import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import { CATEGORIES } from '../constants';
import { ProviderSearchResult } from '../types';
import { Button } from '../components/Button';
import { Search, MapPin, Star, Hammer, X, Phone, MessageCircle, Trophy, ArrowRight, Heart, Filter, Grid, Tag, ArrowLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export const SearchProviders: React.FC = () => {
  const navigate = useNavigate();
  const [filters, setFilters] = useState({
    category: '',
    city: '',
    keyword: ''
  });
  const [results, setResults] = useState<ProviderSearchResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [hasSearched, setHasSearched] = useState(false); // Mantemos false inicialmente para carregar tudo no mount
  const [selectedProvider, setSelectedProvider] = useState<ProviderSearchResult | null>(null);

  const fetchProviders = async (currentFilters: typeof filters) => {
    setLoading(true);
    try {
      const data = await api.searchProviders(currentFilters);
      setResults(data);
      setHasSearched(true);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // Carrega inicial sem filtros
    fetchProviders(filters);
  }, []); // Executa apenas uma vez no mount

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    fetchProviders(filters);
  };

  const toggleCategory = (cat: string) => {
    const newCat = filters.category === cat ? '' : cat;
    setFilters({ ...filters, category: newCat });
    fetchProviders({ ...filters, category: newCat });
  };

  const renderStars = (rating: number) => {
    return (
      <div className="flex items-center bg-yellow-50 px-2 py-1 rounded-md">
        <Star className="w-3.5 h-3.5 text-yellow-500 fill-current mr-1" />
        <span className="text-xs font-bold text-yellow-700">{rating.toFixed(1)}</span>
      </div>
    );
  };

  return (
    <div className="max-w-7xl mx-auto px-4 pb-12">
      
      {/* Botão Voltar ao Menu */}
      <div className="pt-6 mb-2">
        <button 
            onClick={() => navigate('/start')}
            className="group flex items-center text-gray-500 hover:text-brand-600 transition-colors font-medium px-2 py-2 rounded-lg hover:bg-gray-100"
        >
            <ArrowLeft className="w-5 h-5 mr-2 group-hover:-translate-x-1 transition-transform" />
            Voltar para o Menu
        </button>
      </div>

      {/* HEADER MARKETPLACE */}
      <div className="flex flex-col md:flex-row justify-between items-end mb-8 gap-4 border-b border-gray-200 pb-6">
        <div>
            <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight">Mural de Serviços</h1>
            <p className="text-gray-500 mt-2 flex items-center">
              <Grid className="w-4 h-4 mr-2" />
              Encontre o profissional ideal para sua necessidade.
            </p>
        </div>
        
        <Button 
            onClick={() => navigate('/top-providers')} 
            className="bg-gradient-to-r from-yellow-500 to-amber-600 hover:from-yellow-600 hover:to-amber-700 text-white shadow-lg border-0 py-2.5 px-5 rounded-full flex items-center text-sm transform hover:-translate-y-0.5 transition-all"
        >
            <Trophy className="w-4 h-4 mr-2 text-white" />
            <span className="font-bold">Ranking Top 30</span>
            <ArrowRight className="w-4 h-4 ml-2 opacity-80" />
        </Button>
      </div>

      {/* SEARCH BAR & FILTERS */}
      <div className="mb-8 sticky top-20 z-30 bg-gray-50/95 backdrop-blur py-4 -mx-4 px-4 shadow-sm border-b border-gray-200">
        <form onSubmit={handleSearchSubmit} className="max-w-4xl mx-auto flex gap-3">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <input
              type="text"
              className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-brand-500 outline-none shadow-sm bg-white text-gray-900 placeholder-gray-500"
              placeholder="O que você precisa? (Ex: Eletricista, Faxina...)"
              value={filters.keyword}
              onChange={e => setFilters({...filters, keyword: e.target.value})}
            />
          </div>
          <div className="hidden md:block w-1/3 relative">
             <MapPin className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
             <input
              type="text"
              className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-brand-500 outline-none shadow-sm bg-white text-gray-900 placeholder-gray-500"
              placeholder="Cidade"
              value={filters.city}
              onChange={e => setFilters({...filters, city: e.target.value})}
            />
          </div>
          <Button type="submit" className="rounded-xl px-6 aspect-square md:aspect-auto flex items-center justify-center">
            <span className="hidden md:inline">Buscar</span>
            <Search className="md:hidden w-5 h-5" />
          </Button>
        </form>

        {/* Categories Pills */}
        <div className="max-w-7xl mx-auto mt-4 overflow-x-auto pb-2 scrollbar-hide">
          <div className="flex space-x-2">
             <button
                onClick={() => toggleCategory('')}
                className={`flex items-center px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-colors border ${
                  filters.category === '' 
                  ? 'bg-gray-900 text-white border-gray-900' 
                  : 'bg-white text-gray-600 border-gray-200 hover:border-gray-400'
                }`}
             >
               Todos
             </button>
             {CATEGORIES.map(cat => (
               <button
                  key={cat}
                  onClick={() => toggleCategory(cat)}
                  className={`flex items-center px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-colors border ${
                    filters.category === cat 
                    ? 'bg-brand-600 text-white border-brand-600' 
                    : 'bg-white text-gray-600 border-gray-200 hover:border-gray-400'
                  }`}
               >
                 {cat}
               </button>
             ))}
          </div>
        </div>
      </div>

      {/* RESULTS GRID (Marketplace Style) */}
      <div className="min-h-[400px]">
        {loading ? (
          <div className="flex flex-col items-center justify-center h-64">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-brand-600 mb-4"></div>
            <p className="text-gray-500">Carregando ofertas...</p>
          </div>
        ) : (
          <>
            {results.length === 0 ? (
              <div className="text-center py-20 bg-white rounded-2xl border-2 border-dashed border-gray-200">
                <div className="bg-gray-50 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Hammer className="w-10 h-10 text-gray-400" />
                </div>
                <h3 className="text-xl font-bold text-gray-900">Nenhum profissional encontrado</h3>
                <p className="text-gray-500 mt-2">Tente buscar por outro termo ou categoria.</p>
                <Button 
                   variant="outline" 
                   className="mt-6"
                   onClick={() => {
                     setFilters({ category: '', city: '', keyword: '' });
                     fetchProviders({ category: '', city: '', keyword: '' });
                   }}
                >
                  Limpar Filtros
                </Button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {results.map(provider => (
                  <div 
                    key={provider.id} 
                    className="group bg-white rounded-2xl border border-gray-200 shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col overflow-hidden cursor-pointer"
                    onClick={() => setSelectedProvider(provider)}
                  >
                     {/* Card Image (Portfolio) */}
                     <div className="relative h-48 bg-gray-100 overflow-hidden">
                        <img 
                          src={provider.portfolio_image || provider.photo || 'https://via.placeholder.com/400x300'} 
                          alt={provider.nome} 
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        />
                        <div className="absolute top-3 left-3">
                          <span className="bg-white/95 backdrop-blur text-gray-900 text-xs font-bold px-3 py-1 rounded-full shadow-sm">
                            {provider.categories[0]}
                          </span>
                        </div>
                        <button className="absolute top-3 right-3 p-2 rounded-full bg-white/20 hover:bg-white/40 backdrop-blur text-white transition-colors">
                          <Heart className="w-5 h-5" />
                        </button>
                     </div>

                     {/* Card Body */}
                     <div className="p-4 flex flex-col flex-1">
                        <div className="flex justify-between items-start mb-2">
                           <h3 className="text-lg font-bold text-gray-900 leading-tight group-hover:text-brand-600 transition-colors line-clamp-1">
                             {provider.categories[0]} Profissional
                           </h3>
                        </div>

                        {/* Price Tag */}
                        <div className="text-green-700 font-bold text-lg mb-3">
                           {provider.price_estimate || 'A combinar'}
                        </div>
                        
                        <p className="text-gray-500 text-sm line-clamp-2 mb-4 flex-1">
                          {provider.description}
                        </p>

                        <div className="flex items-center text-gray-400 text-xs mb-4">
                           <MapPin className="w-3 h-3 mr-1" />
                           {provider.cidade}
                        </div>

                        {/* Footer Profile */}
                        <div className="pt-4 border-t border-gray-100 flex items-center justify-between">
                           <div className="flex items-center">
                              {provider.photo ? (
                                <img src={provider.photo} className="w-8 h-8 rounded-full border border-gray-200 mr-2 object-cover" alt="" />
                              ) : (
                                <div className="w-8 h-8 rounded-full bg-brand-100 text-brand-600 flex items-center justify-center text-xs font-bold mr-2">
                                  {provider.nome.substring(0, 2)}
                                </div>
                              )}
                              <div className="flex flex-col">
                                <span className="text-xs font-semibold text-gray-900">{provider.nome.split(' ')[0]}</span>
                                <span className="text-[10px] text-gray-400">Online hoje</span>
                              </div>
                           </div>
                           {renderStars(provider.rating)}
                        </div>
                     </div>
                  </div>
                ))}
              </div>
            )}
          </>
        )}
      </div>

      {/* PROVIDER DETAILS MODAL (MANTIDO E MELHORADO) */}
      {selectedProvider && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-in fade-in duration-200">
           <div 
             className="bg-white rounded-3xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden flex flex-col md:flex-row relative animate-in zoom-in-95 duration-200"
             onClick={(e) => e.stopPropagation()}
           >
             <button 
                onClick={() => setSelectedProvider(null)}
                className="absolute top-4 right-4 z-10 bg-black/50 hover:bg-black/70 text-white rounded-full p-2 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>

             {/* Left Column: Images */}
             <div className="w-full md:w-1/2 bg-gray-100 relative h-64 md:h-auto">
                <img 
                  src={selectedProvider.portfolio_image} 
                  className="w-full h-full object-cover"
                  alt="Trabalho"
                />
                <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/60 to-transparent p-6 text-white">
                  <div className="flex items-center gap-2 mb-2">
                    <Tag className="w-4 h-4" />
                    <span className="font-medium text-sm">{selectedProvider.categories.join(', ')}</span>
                  </div>
                  <div className="text-2xl font-bold">{selectedProvider.price_estimate}</div>
                </div>
             </div>

             {/* Right Column: Details */}
             <div className="w-full md:w-1/2 p-8 overflow-y-auto bg-white">
                <div className="flex items-center gap-4 mb-6">
                   <div className="w-16 h-16 rounded-full border-2 border-brand-100 p-0.5">
                      <img 
                        src={selectedProvider.photo || `https://ui-avatars.com/api/?name=${selectedProvider.nome}`} 
                        className="w-full h-full rounded-full object-cover" 
                        alt="Avatar"
                      />
                   </div>
                   <div>
                      <h2 className="text-2xl font-bold text-gray-900 leading-none mb-1">{selectedProvider.nome}</h2>
                      <div className="flex items-center text-gray-500 text-sm">
                        <MapPin className="w-3 h-3 mr-1" />
                        {selectedProvider.cidade}
                      </div>
                   </div>
                   <div className="ml-auto">
                     {renderStars(selectedProvider.rating)}
                   </div>
                </div>

                <div className="space-y-6">
                  <div>
                    <h3 className="font-bold text-gray-900 mb-2">Sobre o Serviço</h3>
                    <p className="text-gray-600 leading-relaxed text-sm">
                      {selectedProvider.description}
                    </p>
                  </div>

                  {/* Actions */}
                  <div className="grid grid-cols-2 gap-3">
                     {selectedProvider.phone && (
                       <>
                          <a 
                            href={`https://wa.me/55${selectedProvider.phone.replace(/\D/g, '')}`} 
                            target="_blank" 
                            rel="noopener noreferrer"
                            className="flex items-center justify-center px-4 py-3 bg-green-500 hover:bg-green-600 text-white rounded-xl font-bold transition-colors shadow-lg shadow-green-200"
                          >
                            <MessageCircle className="w-5 h-5 mr-2" />
                            WhatsApp
                          </a>
                          <a 
                            href={`tel:${selectedProvider.phone.replace(/\D/g, '')}`} 
                            className="flex items-center justify-center px-4 py-3 bg-brand-50 hover:bg-brand-100 text-brand-700 rounded-xl font-medium transition-colors"
                          >
                            <Phone className="w-4 h-4 mr-2" />
                            Ligar
                          </a>
                       </>
                     )}
                  </div>
                  
                  <div className="pt-6 border-t border-gray-100">
                    <h4 className="font-bold text-gray-900 mb-4 text-sm uppercase tracking-wide">Avaliações Recentes</h4>
                    {selectedProvider.reviews && selectedProvider.reviews.length > 0 ? (
                       <div className="space-y-4">
                         {selectedProvider.reviews.map(review => (
                           <div key={review.id} className="bg-gray-50 p-4 rounded-xl">
                              <div className="flex justify-between items-start mb-1">
                                 <span className="font-bold text-gray-900 text-xs">{review.author}</span>
                                 {renderStars(review.rating)}
                              </div>
                              <p className="text-gray-600 text-xs italic">"{review.comment}"</p>
                           </div>
                         ))}
                       </div>
                    ) : (
                       <p className="text-gray-400 text-sm italic">Nenhuma avaliação ainda.</p>
                    )}
                  </div>
                </div>
             </div>
           </div>
        </div>
      )}
    </div>
  );
};

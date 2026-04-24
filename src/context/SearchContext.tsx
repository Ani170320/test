import React, { createContext, useContext, useState, ReactNode } from 'react';

interface SearchContextType {
  searchTerm: string;
  setSearchTerm: (term: string) => void;
  showSearchResults: boolean;
  setShowSearchResults: (show: boolean) => void;
}

const SearchContext = createContext<SearchContextType | null>(null);

export const SearchProvider = ({ children }: { children: ReactNode }) => { 
  const [searchTerm, setSearchTerm] = useState('');
  const [showSearchResults, setShowSearchResults] = useState(false);

  return (
    <SearchContext.Provider
      value={{ searchTerm, setSearchTerm, showSearchResults, setShowSearchResults }}
    >
      {children}
    </SearchContext.Provider>
  );
};

export const useSearch = () => {
  const context = useContext(SearchContext);
  if (!context) { 
    throw new Error('useSearch must be used within a SearchProvider');
  }
  return context;
};



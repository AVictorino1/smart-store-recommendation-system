import { createContext, useContext, useState } from "react"

const SearchContext = createContext(null)

export function SearchProvider({ children }) {
    const [query, setQuery] = useState("")
    const [aiResults, setAiResults] = useState(null)
    const [isSearching, setIsSearching] = useState(false)

    return (
        <SearchContext.Provider value={{ query, setQuery, aiResults, setAiResults, isSearching, setIsSearching }}>
            {children}
        </SearchContext.Provider>
    )
}

export function useSearch() {
    return useContext(SearchContext)
}
import { FiSearch } from "react-icons/fi"
import styles from "./SearchBar.module.css"
import { useSearch } from "../../context/SearchContext"

function SearchBar({ placeholder = "Buscar" }) {
    const { query, setQuery, setAiResults, setIsSearching } = useSearch()

    async function handleAiSearch() {
        if (query.length < 3) return

        console.log(typeof query)
        setIsSearching(true)
        try {
            const res = await fetch("http://localhost:8000/search", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ query })
            })
            const data = await res.json()
            setAiResults(data)
        } catch (error) {
            console.error(error)
        } finally {
            setIsSearching(false)
        }
    }

    function handleKeyDown(e) {
        if (e.key === "Enter") handleAiSearch()
    }

    function handleChange(e) {
        setQuery(e.target.value)
        if (e.target.value === "") setAiResults(null)
    }

    const isActive = query.length >= 3

    return (
        <div className={styles.wrapper}>
            <div className={styles.searchBar}>
                <FiSearch
                    className={`${styles.icon} ${isActive ? styles.iconActive : ""}`}
                    onClick={handleAiSearch}
                />
                <input
                    type="text"
                    className={styles.input}
                    placeholder={placeholder}
                    value={query}
                    onChange={handleChange}
                    onKeyDown={handleKeyDown}
                />
            </div>
        </div>
    )
}

export default SearchBar
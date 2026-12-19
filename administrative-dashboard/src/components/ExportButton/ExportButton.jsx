import { BsDownload } from "react-icons/bs";
import styles from "./ExportButton.module.css";
function ExportButton({headers, rows}) {
    

   function ExportProducts()
   {

        const csvContent = [headers, ...rows]
            .map(row =>
                row.map(value => {
                    const text = String(value ?? "")
                    return `"${text.replace(/"/g, '""')}"`
                }).join(",")
            )
            .join("\r\n")

        const blob = new Blob(
            ["\uFEFF" + csvContent],
            { type: "text/csv;charset=utf-8;" }
        )

        const url = URL.createObjectURL(blob)
        const link = document.createElement("a")

        link.href = url
        link.download = "inventario_productos.csv"
        link.click()

        URL.revokeObjectURL(url)
   }

    return (
            <>
                <button
                    type="button"
                    className={styles.exportButton}
                    onClick={ExportProducts}
                    title="Exportar inventario"
                    aria-label="Exportar inventario"
                    
                >
                    
                    <BsDownload size={"12px"} />
                    <span>Exportar</span>
                </button>
            </>
    )
}
export default ExportButton
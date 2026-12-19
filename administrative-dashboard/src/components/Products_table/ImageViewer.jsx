import { useEffect, useRef, useState } from "react";
import styles from "./ImageViewer.module.css";

function ImageViewer({ src, alt = "Imagen del producto", onClose }) {
    const [zoom, setZoom] = useState(1);
    const [position, setPosition] = useState({ x: 0, y: 0 });
    const [isDragging, setIsDragging] = useState(false);

    const imageRef = useRef(null);
    const dragStart = useRef(null);

    useEffect(() => {
        function handleKeyDown(event) {
            if (event.key === "Escape") {
                onClose();
            }
        }

        window.addEventListener("keydown", handleKeyDown);

        return () => {
            window.removeEventListener("keydown", handleKeyDown);
        };
    }, [onClose]);

    useEffect(() => {
        document.body.style.overflow = "hidden";

        return () => {
            document.body.style.overflow = "";
        };
    }, []);

    function changeZoom(amount) {
        setZoom(current => {
            const nextZoom = Math.min(3, Math.max(1, current + amount));

            if (nextZoom === 1) {
                setPosition({ x: 0, y: 0 });
            }

            return nextZoom;
        });
    }

    function resetZoom() {
        setZoom(1);
        setPosition({ x: 0, y: 0 });
    }

    function handlePointerDown(event) {
        if (zoom <= 1) return;

        event.preventDefault();
        event.currentTarget.setPointerCapture(event.pointerId);

        dragStart.current = {
            pointerX: event.clientX,
            pointerY: event.clientY,
            imageX: position.x,
            imageY: position.y,
        };

        setIsDragging(true);
    }

    function handlePointerMove(event) {
        if (!dragStart.current || !imageRef.current) return;

        const deltaX = event.clientX - dragStart.current.pointerX;
        const deltaY = event.clientY - dragStart.current.pointerY;

        const maxX = (imageRef.current.clientWidth * (zoom - 1)) / 2;
        const maxY = (imageRef.current.clientHeight * (zoom - 1)) / 2;

        const nextX = dragStart.current.imageX + deltaX;
        const nextY = dragStart.current.imageY + deltaY;

        setPosition({
            x: Math.max(-maxX, Math.min(maxX, nextX)),
            y: Math.max(-maxY, Math.min(maxY, nextY)),
        });
    }

    function handlePointerUp() {
        dragStart.current = null;
        setIsDragging(false);
    }

    return (
        <div className={styles.overlay} onClick={onClose}>
            <button
                className={styles.closeButton}
                onClick={onClose}
                aria-label="Cerrar visor"
                title="Cerrar"
            >
                ×
            </button>

            <div
                className={styles.viewer}
                onClick={event => event.stopPropagation()}
            >
                <img
                    ref={imageRef}
                    className={`${styles.image} ${
                        zoom > 1 ? styles.zoomedImage : ""
                    } ${isDragging ? styles.dragging : ""}`}
                    src={src}
                    alt={alt}
                    draggable={false}
                    style={{
                        transform: `translate(${position.x}px, ${position.y}px) scale(${zoom})`,
                    }}
                    onPointerDown={handlePointerDown}
                    onPointerMove={handlePointerMove}
                    onPointerUp={handlePointerUp}
                    onPointerCancel={handlePointerUp}
                    onLostPointerCapture={handlePointerUp}
                />
            </div>

            <div
                className={styles.zoomControls}
                onClick={event => event.stopPropagation()}
            >
                <button
                    onClick={() => changeZoom(-0.25)}
                    disabled={zoom <= 1}
                    aria-label="Alejar"
                >
                    −
                </button>

                <span>{Math.round(zoom * 100)}%</span>

                <button
                    onClick={() => changeZoom(0.25)}
                    disabled={zoom >= 3}
                    aria-label="Acercar"
                >
                    +
                </button>

                <button onClick={resetZoom}>
                    Restablecer
                </button>
            </div>
        </div>
    );
}

export default ImageViewer;
//Maps each alert type to a color
const STYLES = {
    success: "bg-success-1 text-primary",
    error: "bg-error-1 text-background-1",
    warning: "bg-warning-1 text-primary",
};

/**
 * Reusable pop-up message
 * @param {"success"|"error"|"warning"} type - picks the color scheme
 * @param {string} name - bold title
 * @param {string} description - message shown under the title
 * @returns 
 */
export default function Alert({ type, name, description}) {

    const key = typeof type === "string" ? type.toLowerCase() : "";

    if (!STYLES[key]) {
        throw new TypeError("Alert type must be 'success', 'error', or 'warning'");
    }
    if (!name || !description) {
        throw new TypeError("Alert requires a name and a description");
    }

    return (
        <div  data-testid="alert" role="alert" className={`rounded p-4 ${STYLES[key]}`}>
            <p className="font-bold">{name}</p>
            <p>{description}</p>
        </div>
    );
}
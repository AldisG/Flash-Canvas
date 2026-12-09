import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogDescription,
    DialogFooter,
} from "@/components/ui/dialog";
import { useLocation, useNavigate } from "react-router-dom";
import { BookOpen, Settings, Download, Upload, Settings2 } from "lucide-react";
import { useRef, useState } from "react";
import { useCards } from "@/hooks/use-cards";

interface NavigationProps {
    isBar?: boolean;
}

const Navigation = ({ isBar }: NavigationProps) => {
    const navigate = useNavigate();
    const { pathname } = useLocation();
    const { getExportData, importCards } = useCards();
    const [importExportDataModal, setImportExportDataModal] = useState(false);
    const [statusMsg, setStatusMsg] = useState<{ type: "success" | "error"; text: string } | null>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const toggleImportExportDataModal = () => {
        setStatusMsg(null);
        setImportExportDataModal(!importExportDataModal);
    };

    const handleExport = () => {
        const data = getExportData();
        if (!data) {
            setStatusMsg({ type: "error", text: "No saved data found to export." });
            return;
        }

        const blob = new Blob([data], { type: "application/json" });
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        const now = new Date();
        const pad = (value: number) => String(value).padStart(2, "0");
        const timestamp = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}_${pad(now.getHours())}-${pad(now.getMinutes())}`;

        link.href = url;
        link.download = `language_learning_cards-${timestamp}.json`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);

        setStatusMsg({ type: "success", text: "Data exported successfully." });
    };

    const handleImportClick = () => {
        fileInputRef.current?.click();
    };

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = (event) => {
            try {
                const text = event.target?.result as string;
                const parsed: unknown = JSON.parse(text);
                if (!importCards(parsed)) {
                    setStatusMsg({ type: "error", text: "Invalid data file. Import failed." });
                    return;
                }

                setStatusMsg({ type: "success", text: "Data imported successfully. Reloading..." });
                setTimeout(() => window.location.reload(), 1000);
            } catch (err) {
                setStatusMsg({ type: "error", text: "Invalid JSON file. Import failed." });
            }
        };
        reader.onerror = () => {
            setStatusMsg({ type: "error", text: "Could not read the file." });
        };
        reader.readAsText(file);

        // reset so selecting the same file again still fires onChange
        e.target.value = "";
    };

    return (
        <>
            {isBar ? (
                <div className="w-full flex justify-between items-center my-8">
                    <div className="flex gap-x-4">
                        <Button
                            variant="outline"
                            className={`px-2 py-1 text-sm text-white shadow-md bg-transparent active:bg-sky-700 ${pathname == '/Flash-Canvas/practice' && 'bg-sky-700'}`}
                            onClick={() => { navigate('/Flash-Canvas/practice') }}>
                            Practice
                        </Button>
                        <Button
                            variant="outline"
                            className={`px-2 py-1 text-sm text-white shadow-md bg-transparent active:bg-sky-700 ${pathname == '/Flash-Canvas/manage' && 'bg-sky-700'}`}
                            onClick={() => navigate('/Flash-Canvas/manage')}>
                            Manage Cards
                        </Button>
                    </div>

                    <Button
                        variant="outline"
                        className="px-2 py-1 text-sm text-white shadow-md bg-transparent active:bg-sky-700"
                        onClick={toggleImportExportDataModal}>
                        <Settings2 />
                    </Button>
                </div>
            ) : (
                <div className="grid grid-cols-1 gap-4 my-4">
                    <Button
                        size="lg"
                        className="h-16 text-xl shadow-lg"
                        onClick={() => navigate('/Flash-Canvas/practice')}
                    >
                        <BookOpen className="mr-3 w-6 h-6" />
                        Start Practicing
                    </Button>

                    <Button
                        variant="outline"
                        size="lg"
                        className="h-16 text-xl"
                        onClick={() => navigate('/Flash-Canvas/manage')}
                    >
                        <Settings className="mr-3 w-6 h-6" />
                        Manage Cards
                    </Button>
                </div>
            )}

            <Dialog open={importExportDataModal} onOpenChange={setImportExportDataModal}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Import / Export Data</DialogTitle>
                        <DialogDescription>
                            Export your saved flashcards to a file, or import a previously saved file to restore them.
                        </DialogDescription>
                    </DialogHeader>

                    <div className="flex flex-col gap-3 py-2">
                        <Button onClick={handleImportClick} variant="outline" className="w-full justify-start">
                            <Upload className="mr-2 w-4 h-4" />
                            Import Data
                        </Button>

                        <Button onClick={handleExport} className="w-full justify-start">
                            <Download className="mr-2 w-4 h-4" />
                            Export Data
                        </Button>
                        <input
                            ref={fileInputRef}
                            type="file"
                            accept="application/json"
                            className="hidden"
                            onChange={handleFileChange}
                        />

                        {statusMsg && (
                            <p className={`text-sm ${statusMsg.type === "error" ? "text-red-500" : "text-green-600"}`}>
                                {statusMsg.text}
                            </p>
                        )}
                    </div>

                    <DialogFooter>
                        <Button variant="ghost" onClick={() => setImportExportDataModal(false)}>
                            Close
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </>
    )
}

export default Navigation;

export default function Resources() {
    return (
        <div className="bg-white shadow overflow-hidden sm:rounded-lg">
            <div className="px-4 py-5 sm:px-6">
                <h3 className="text-lg leading-6 font-medium text-gray-900">Learning Resources</h3>
                <p className="mt-1 max-w-2xl text-sm text-gray-500">Curated materials to help you succeed.</p>
            </div>
            <div className="border-t border-gray-200 p-6">
                <ul className="list-disc pl-5 space-y-2 text-gray-900">
                    <li>Data Structures Guide</li>
                    <li>System Design Basics</li>
                    <li>Interview Etiquette</li>
                </ul>
            </div>
        </div>
    );
}

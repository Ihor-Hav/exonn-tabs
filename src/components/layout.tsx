import { X, ChevronDown, ChevronUp } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useLocation } from "react-router-dom";
import { Outlet, Link } from "react-router-dom";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { iconMap } from "@/icons/iconsMap";

const mockTabs = [
  { title: "Dashboard", url: "/dashboard", isPinned: false },
  { title: "Banking", url: "/banking", isPinned: false },
  { title: "Telefonie", url: "/telefonie", isPinned: false },
  { title: "Accounting", url: "/accounting", isPinned: false },
  { title: "Verkauf", url: "/verkauf", isPinned: false },
  { title: "Statistik", url: "/statistik", isPinned: false },
  { title: "Post Office", url: "/post-office", isPinned: false },
  { title: "Administration", url: "/administration", isPinned: false },
  { title: "Help", url: "/help", isPinned: false },
  { title: "Warenbestand", url: "/warenbestand", isPinned: false },
  { title: "Auswahlisten", url: "/auswahlisten", isPinned: false },
  { title: "Einkauf", url: "/einkauf", isPinned: false },
  { title: "Rechn", url: "/rechn", isPinned: false },
  { title: "Logerverwaultung", url: "/logerverwaultung", isPinned: false },
];

type Tab = (typeof mockTabs)[number];

export default function Layout() {
  const savedTabs = localStorage.getItem("tabs");
  const initialTabs: Tab[] = savedTabs ? JSON.parse(savedTabs) : mockTabs;
  const [allTabs, setAllTabs] = useState<Tab[]>(initialTabs);
  const [visibleTabs, setVisibleTabs] = useState<Tab[]>([]);
  const [overflowTabs, setOverflowTabs] = useState<Tab[]>([]);
  const [draggedTab, setDraggedTab] = useState<Tab | null>(null);

  const [contextMenu, setContextMenu] = useState<{
    x: number;
    y: number;
    tab: Tab | null;
  }>({ x: 0, y: 0, tab: null });

  const tabsRef = useRef<HTMLDivElement>(null);
  const location = useLocation();
  const tabRefs = useRef<Record<string, HTMLDivElement | null>>({});

  const updateVisibleOverflow = () => {
    if (!tabsRef.current) return;
    const containerWidth = tabsRef.current.offsetWidth;
    const moreButtonWidth = 50;
    let usedWidth = 0;
    const visible: Tab[] = [];
    const overflow: Tab[] = [];

    const pinnedTabs = allTabs.filter((t) => t.isPinned);
    const unpinnedTabs = allTabs.filter((t) => !t.isPinned);

    [...pinnedTabs, ...unpinnedTabs].forEach((tab) => {
      const tabWidth = tabRefs.current[tab.url]?.offsetWidth || 120;
      if (usedWidth + tabWidth < containerWidth - moreButtonWidth) {
        visible.push(tab);
        usedWidth += tabWidth;
      } else {
        overflow.push(tab);
      }
    });

    setVisibleTabs(visible);
    setOverflowTabs(overflow);
  };

  useEffect(() => {
    localStorage.setItem("tabs", JSON.stringify(allTabs));
    updateVisibleOverflow(allTabs);
  }, [allTabs]);

  useEffect(() => {
    const handleResize = () => updateVisibleOverflow(allTabs);
    window.addEventListener("resize", handleResize);
    handleResize();
    return () => window.removeEventListener("resize", handleResize);
  }, [allTabs]);

  const handleDelete = (url: string) =>
    setAllTabs((prev) => prev.filter((t) => t.url !== url));
  const togglePin = (url: string) =>
    setAllTabs((prev) =>
      prev.map((t) => (t.url === url ? { ...t, isPinned: !t.isPinned } : t)),
    );

  return (
    <>
      <header>
        <nav className="flex items-center gap-2 bg-white">
          <div ref={tabsRef} className="flex flex-1 overflow-hidden">
            {visibleTabs.map((tab) => (
              <div
                ref={(el) => (tabRefs.current[tab.url] = el)}
                key={tab.url}
                draggable
                onDragStart={() => setDraggedTab(tab)}
                onDragOver={(e) => e.preventDefault()}
                onDrop={() => {
                  if (!draggedTab) return;
                  const newTabs = [...allTabs];
                  const from = newTabs.findIndex(
                    (t) => t.url === draggedTab.url,
                  );
                  const to = newTabs.findIndex((t) => t.url === tab.url);
                  const [moved] = newTabs.splice(from, 1);
                  newTabs.splice(to, 0, moved);
                  setAllTabs(newTabs);
                }}
                onContextMenu={(e) => {
                  e.preventDefault();
                  setContextMenu({ x: e.clientX, y: e.clientY, tab });
                }}
                className={`flex items-center border-t-2 box-border cursor-pointer group ${
                  location.pathname === tab.url
                    ? "bg-blue-200/30 border-t-blue-400"
                    : "border-t-gray-300 hover:bg-muted text-muted-foreground"
                } active:bg-gray-400 active:text-white`}
              >
                <Link
                  to={tab.url}
                  className="flex items-center gap-2 px-4 py-2 whitespace-nowrap"
                >
                  {iconMap[tab.url]}
                  {!tab.isPinned && <span>{tab.title}</span>}
                </Link>
                {!tab.isPinned && (
                  <X
                    size={14}
                    className="hidden group-hover:block ml-1 mr-2 text-red-500 cursor-pointer"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDelete(tab.url);
                    }}
                  />
                )}
              </div>
            ))}
          </div>

          {overflowTabs.length > 0 && (
            <DropdownMenu>
              <DropdownMenuTrigger className="flex items-center justify-center px-4 py-2 border rounded bg-blue-400 text-white">
                <ChevronUp />
              </DropdownMenuTrigger>
              <DropdownMenuContent>
                {overflowTabs.map((tab) => (
                  <DropdownMenuItem key={tab.url}>
                    <Link to={tab.url} className="flex gap-2 items-center">
                      {iconMap[tab.url]} {tab.title}
                      {!tab.isPinned && (
                        <X
                          size={15}
                          className="text-red-500 ml-2 cursor-pointer"
                          onClick={() => handleDelete(tab.url)}
                        />
                      )}
                    </Link>
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
          )}
        </nav>

        {contextMenu.tab && (
          <div
            className="fixed z-50 text-muted-foreground bg-white border rounded shadow-md w-40"
            style={{ top: contextMenu.y, left: contextMenu.x }}
          >
            <button
              className="w-full text-left px-3 py-2 hover:bg-gray-100"
              onClick={() => {
                togglePin(contextMenu.tab!.url);
                setContextMenu({ ...contextMenu, tab: null });
              }}
            >
              {contextMenu.tab.isPinned ? "Unpin tab" : "Pin tab"}
            </button>
          </div>
        )}
      </header>

      <main className="bg-blue-200/30 h-screen w-screen p-5">
        <div className="bg-white w-full h-full">
          <Outlet />
        </div>
      </main>
    </>
  );
}

"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  Archive,
  BookOpen,
  Briefcase,
  Check,
  ChevronDown,
  Clock,
  Compass,
  Eye,
  EyeOff,
  Flame,
  Heart,
  Home,
  Info,
  Layers,
  LayoutGrid,
  LoaderCircle,
  LockKeyhole,
  MapPin,
  Pencil,
  Plus,
  RotateCcw,
  Search,
  Shuffle,
  Sparkles,
  Sun,
  Sunset,
  Tag,
  Trees,
  UtensilsCrossed,
  Wallet,
  X,
  Zap,
} from "lucide-react";

const CATEGORIES = [
  {
    id: "courses",
    label: "Courses & Effort",
    description: "Structured by how much time and focus you want to give.",
    icon: Flame,
    badgeBg: "bg-[#fff1eb]",
    badgeText: "text-[#b84321]",
    dot: "bg-[#d95d39]",
    border: "border-[#f3d4c8]",
    menus: [
      { value: "Appetizers", hint: "Quick 5–15 min hits" },
      { value: "Entrees", hint: "Immersive, fulfilling activities" },
      { value: "Side dishes", hint: "Pair nicely with chores or work" },
      { value: "Desserts", hint: "Pure treats & rewards" },
    ],
  },
  {
    id: "mood",
    label: "Mood & Care",
    description: "Activities matched to your emotional battery.",
    icon: Heart,
    badgeBg: "bg-[#fdf0f6]",
    badgeText: "text-[#9d2b5b]",
    dot: "bg-[#c83e75]",
    border: "border-[#f3cfe0]",
    menus: [
      { value: "Bad-day rescue", hint: "Low-friction comfort when drained" },
      { value: "Good day", hint: "Amplify a bright mood" },
      { value: "Solo dates", hint: "Intentional time with yourself" },
    ],
  },
  {
    id: "explore",
    label: "Explore & Wonder",
    description: "Curiosity, novelty, and quiet deep dives.",
    icon: Compass,
    badgeBg: "bg-[#fef6e6]",
    badgeText: "text-[#9a5b13]",
    dot: "bg-[#d9822b]",
    border: "border-[#f5deb3]",
    menus: [
      { value: "Specials", hint: "Seasonal or rare treats" },
      { value: "The Unknown", hint: "Spontaneous & surprising" },
      { value: "Books & reading", hint: "Stories, essays & quiet pages" },
    ],
  },
  {
    id: "horizon",
    label: "Someday & Horizon",
    description: "Bigger ideas and adventures to look forward to.",
    icon: Sunset,
    badgeBg: "bg-[#f2f1fb]",
    badgeText: "text-[#4c428c]",
    dot: "bg-[#6356b5]",
    border: "border-[#dad6f5]",
    menus: [
      { value: "Future wishlist", hint: "Ideas to plan for later" },
    ],
  },
];

const ALL_MENUS = CATEGORIES.flatMap((c) => c.menus.map((m) => m.value));
const MENU_TO_CATEGORY = Object.fromEntries(
  CATEGORIES.flatMap((c) => c.menus.map((m) => [m.value, c]))
);

const PLACES = ["Home", "Office", "Outside"];
const ENERGIES = ["Very Low", "Low", "Medium", "High"];
const NEEDS = [
  "Comfort",
  "Reset",
  "Connection",
  "Curiosity",
  "Accomplishment",
  "Novelty",
  "Rest",
  "Movement",
  "Creativity",
];
const TIMES = ["5–15 min", "15–40 min", "1–3 hours", "Half day+"];
const COSTS = ["Free", "Low", "Moderate", "High"];
const REQUIREMENTS = [
  "Money / Budget",
  "Free day",
  "Internet access",
  "PC / Laptop",
  "Phone",
  "Headphones",
  "Quiet environment",
  "Privacy",
  "Someone available",
  "Transportation",
  "Booking / Reservation",
  "Specific equipment",
  "Ingredients / Food access",
  "Screen",
  "Music / Manga access",
  "Book / Reading access",
];

const BLANK_ITEM = {
  activity: "",
  description: "",
  menu: "Appetizers",
  location: [],
  energy: [],
  time: "",
  need: [],
  cost: "",
  requirements: [],
  active: true,
};

async function api(path, opts = {}) {
  const r = await fetch(path, {
    ...opts,
    headers: { "Content-Type": "application/json", ...(opts.headers || {}) },
  });
  const j = await r.json();
  if (!r.ok) throw Error(j.error || "Something went wrong.");
  return j;
}

function getCategoryForMenu(menuName) {
  return (
    MENU_TO_CATEGORY[menuName] || {
      id: "other",
      label: "Uncategorized",
      description: "Items without a matched menu category.",
      icon: Layers,
      badgeBg: "bg-stone-100",
      badgeText: "text-stone-700",
      dot: "bg-stone-500",
      border: "border-stone-200",
    }
  );
}

function mergeKnownAndCustom(known, current) {
  const set = new Set(known);
  const extras = (current || []).filter((x) => x && !set.has(x));
  return [...known, ...extras];
}

function Brand({ subtitle = false }) {
  return (
    <div className="flex items-center gap-3">
      <div className="relative grid h-10 w-10 shrink-0 place-items-center">
        <svg
          width="40"
          height="40"
          viewBox="0 0 64 64"
          fill="none"
          aria-hidden="true"
          className="drop-shadow-[0_6px_14px_rgba(217,93,57,0.28)]"
        >
          <defs>
            <linearGradient
              id="brand-bg"
              x1="8"
              y1="6"
              x2="58"
              y2="58"
              gradientUnits="userSpaceOnUse"
            >
              <stop offset="0%" stopColor="#f59e0b" />
              <stop offset="48%" stopColor="#d95d39" />
              <stop offset="100%" stopColor="#9f2f19" />
            </linearGradient>
          </defs>
          <rect x="2" y="2" width="60" height="60" rx="18" fill="url(#brand-bg)" />
          <rect
            x="4.5"
            y="4.5"
            width="55"
            height="55"
            rx="15.5"
            stroke="#ffffff"
            strokeOpacity="0.24"
            strokeWidth="1.5"
          />
          <circle
            cx="32"
            cy="32"
            r="18"
            stroke="#fff7ed"
            strokeOpacity="0.34"
            strokeWidth="2.2"
            strokeDasharray="28 10 6 10"
            strokeLinecap="round"
          />
          <path
            d="M32 13.5C33.4 23.6 40.4 30.6 50.5 32C40.4 33.4 33.4 40.4 32 50.5C30.6 40.4 23.6 33.4 13.5 32C23.6 30.6 30.6 23.6 32 13.5Z"
            fill="#ffffff"
          />
          <circle cx="46.5" cy="17.5" r="3.5" fill="#fef3c7" />
        </svg>
      </div>
      <div className="leading-none">
        <span className="flex items-baseline gap-1 text-lg tracking-tight text-stone-900">
          <span className="font-extrabold">Dopa</span>
          <span className="font-display text-[22px] italic text-[#d95d39]">
            Menu
          </span>
        </span>
        {subtitle && (
          <span className="mt-0.5 block text-[10px] font-bold uppercase tracking-[0.18em] text-stone-500">
            Living Choice Index
          </span>
        )}
      </div>
    </div>
  );
}

function SelectDropdown({
  label,
  icon: Icon,
  value,
  onChange,
  options,
  groups,
  placeholder = "Choose…",
  name,
  counts,
}) {
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const containerRef = useRef(null);

  const flatOptions = useMemo(() => {
    if (groups) return groups.flatMap((g) => g.options);
    return options || [];
  }, [groups, options]);

  const selected = flatOptions.find((o) => o.value === value);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    const onKeyDown = (e) => {
      if (e.key === "Escape") {
        setOpen(false);
      } else if (e.key === "ArrowDown") {
        e.preventDefault();
        setActiveIndex((prev) => (prev + 1) % Math.max(flatOptions.length, 1));
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        setActiveIndex((prev) =>
          prev <= 0 ? flatOptions.length - 1 : prev - 1
        );
      } else if (e.key === "Enter" && activeIndex >= 0 && flatOptions[activeIndex]) {
        e.preventDefault();
        onChange(flatOptions[activeIndex].value);
        setOpen(false);
      }
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open, activeIndex, flatOptions, onChange]);

  const handleToggle = () => {
    if (!open) {
      const idx = flatOptions.findIndex((o) => o.value === value);
      setActiveIndex(idx >= 0 ? idx : 0);
    }
    setOpen((prev) => !prev);
  };

  const renderOption = (opt) => {
    const isSelected = opt.value === value;
    const idx = flatOptions.findIndex((o) => o.value === opt.value);
    const isFocused = idx === activeIndex;
    const OptIcon = opt.icon;
    const count = counts ? counts[opt.value] : undefined;

    return (
      <button
        key={opt.value || "__empty"}
        type="button"
        role="option"
        aria-selected={isSelected}
        onClick={() => {
          onChange(opt.value);
          setOpen(false);
        }}
        className={`flex w-full items-center justify-between gap-2.5 rounded-xl px-3 py-2 text-left text-sm transition-colors ${
          isSelected
            ? "bg-[#fff1eb] font-semibold text-[#b84321]"
            : isFocused
            ? "bg-stone-100 text-stone-900"
            : "text-stone-700 hover:bg-stone-50"
        }`}
      >
        <div className="flex min-w-0 items-center gap-2.5">
          {OptIcon && (
            <OptIcon
              size={15}
              className={isSelected ? "text-[#d95d39]" : "text-stone-400"}
            />
          )}
          {opt.dot && <span className={`h-2 w-2 shrink-0 rounded-full ${opt.dot}`} />}
          <div className="min-w-0">
            <div className="truncate">{opt.label}</div>
            {opt.hint && (
              <div className="truncate text-[11px] font-normal text-stone-500">
                {opt.hint}
              </div>
            )}
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          {typeof count === "number" && (
            <span
              className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                isSelected
                  ? "bg-[#d95d39]/15 text-[#b84321]"
                  : "bg-stone-100 text-stone-500"
              }`}
            >
              {count}
            </span>
          )}
          {isSelected && <Check size={15} className="text-[#d95d39]" />}
        </div>
      </button>
    );
  };

  return (
    <div ref={containerRef} className="relative">
      {name && <input type="hidden" name={name} value={value} />}
      {label && (
        <span className="mb-1.5 flex items-center gap-1.5 text-xs font-bold text-stone-500">
          {Icon && <Icon size={13} className="text-[#d95d39]" />}
          {label}
        </span>
      )}
      <button
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={handleToggle}
        className={`flex w-full items-center justify-between gap-2 rounded-2xl border bg-white px-3.5 py-2.5 text-left text-sm transition-all ${
          open
            ? "border-[#d95d39] ring-4 ring-[#d95d39]/15"
            : "border-[#e8e1d7] hover:border-stone-300"
        }`}
      >
        <span className="flex min-w-0 items-center gap-2">
          {selected?.dot && (
            <span className={`h-2 w-2 shrink-0 rounded-full ${selected.dot}`} />
          )}
          {selected?.icon && (
            <selected.icon size={15} className="shrink-0 text-[#d95d39]" />
          )}
          <span className="truncate font-medium text-stone-900">
            {selected ? selected.label : placeholder}
          </span>
        </span>
        <ChevronDown
          size={16}
          className={`shrink-0 text-stone-400 transition-transform duration-200 ${
            open ? "rotate-180 text-[#d95d39]" : ""
          }`}
        />
      </button>

      {open && (
        <div
          role="listbox"
          className="absolute left-0 right-0 z-50 mt-2 max-h-80 min-w-[230px] overflow-y-auto rounded-2xl border border-[#e8e1d7] bg-white p-1.5 shadow-2xl shadow-stone-900/15"
        >
          {groups
            ? groups.map((group) => (
                <div key={group.label} className="mb-1.5 last:mb-0">
                  <div className="flex items-center gap-1.5 px-3 py-1.5 text-[11px] font-bold uppercase tracking-wider text-stone-400">
                    {group.dot && (
                      <span className={`h-1.5 w-1.5 rounded-full ${group.dot}`} />
                    )}
                    {group.label}
                  </div>
                  <div className="space-y-0.5">{group.options.map(renderOption)}</div>
                </div>
              ))
            : (options || []).map(renderOption)}
        </div>
      )}
    </div>
  );
}

export default function MenuApp() {
  const [auth, setAuth] = useState(false);
  const [configured, setConfigured] = useState(true);
  const [items, setItems] = useState([]);
  const [busy, setBusy] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [showPw, setShowPw] = useState(false);

  // Filters & view state
  const [where, setWhere] = useState("Anywhere");
  const [menu, setMenu] = useState("All menus");
  const [categoryTab, setCategoryTab] = useState("all");
  const [energyFilter, setEnergyFilter] = useState("All");
  const [timeFilter, setTimeFilter] = useState("All");
  const [needFilter, setNeedFilter] = useState("All");
  const [costFilter, setCostFilter] = useState("All");
  const [reqFilter, setReqFilter] = useState("All");
  const [query, setQuery] = useState("");
  const [viewMode, setViewMode] = useState("grouped"); // "grouped" | "grid"
  const [spotlight, setSpotlight] = useState(null);
  const [expandedCards, setExpandedCards] = useState(() => new Set());

  // Modal state
  const [edit, setEdit] = useState(null);
  const [modal, setModal] = useState(false);
  const [modalMenu, setModalMenu] = useState("Appetizers");
  const [modalTime, setModalTime] = useState("");
  const [modalCost, setModalCost] = useState("");
  const [modalLocation, setModalLocation] = useState([]);
  const [modalEnergy, setModalEnergy] = useState([]);
  const [modalNeed, setModalNeed] = useState([]);
  const [modalRequirements, setModalRequirements] = useState([]);
  const [toast, setToast] = useState("");
  const dialogRef = useRef(null);

  useEffect(() => {
    (async () => {
      try {
        const s = await api("/api/session");
        setAuth(s.authenticated);
        setConfigured(s.configured);
        if (s.authenticated) {
          const d = await api("/api/items");
          setItems(d.items);
        }
      } catch (e) {
        setError(e.message);
      } finally {
        setBusy(false);
      }
    })();
  }, []);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (modal && !dialog.open) {
      dialog.showModal();
    } else if (!modal && dialog.open) {
      dialog.close();
    }
  }, [modal]);

  const showToast = (t) => {
    setToast(t);
    setTimeout(() => setToast(""), 2600);
  };

  const openModalFor = (item) => {
    const target = item || BLANK_ITEM;
    setEdit(target);
    setModalMenu(target.menu || "Appetizers");
    setModalTime(target.time || "");
    setModalCost(target.cost || "");
    setModalLocation(target.location || []);
    setModalEnergy(target.energy || []);
    setModalNeed(target.need || []);
    setModalRequirements(target.requirements || []);
    setModal(true);
  };

  const toggleMulti = (setter, value) => {
    setter((prev) =>
      prev.includes(value) ? prev.filter((x) => x !== value) : [...prev, value]
    );
  };

  const toggleCardDetails = (id) => {
    setExpandedCards((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const save = async (e) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const activity = String(fd.get("activity") || "").trim();
    const description = String(fd.get("description") || "").trim();

    if (!activity) {
      setError("Please enter an activity name.");
      return;
    }

    const data = {
      activity,
      description,
      menu: modalMenu || "Appetizers",
      time: modalTime,
      cost: modalCost,
      location: modalLocation,
      energy: modalEnergy,
      need: modalNeed,
      requirements: modalRequirements,
      active: true,
    };

    setSaving(true);
    try {
      const r = edit?.id
        ? await api(`/api/items/${edit.id}`, {
            method: "PATCH",
            body: JSON.stringify(data),
          })
        : await api("/api/items", {
            method: "POST",
            body: JSON.stringify(data),
          });
      setItems(
        edit?.id
          ? items.map((i) => (i.id === r.item.id ? r.item : i))
          : [r.item, ...items]
      );
      if (spotlight?.id === r.item.id) setSpotlight(r.item);
      setModal(false);
      showToast("Saved to Notion");
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const activeItems = useMemo(() => items.filter((i) => i.active), [items]);

  const counts = useMemo(() => {
    const c = {
      places: { Anywhere: activeItems.length },
      menus: { "All menus": activeItems.length },
      energies: { All: activeItems.length },
      times: { All: activeItems.length },
      needs: { All: activeItems.length },
      costs: { All: activeItems.length },
      requirements: {
        All: activeItems.length,
        None: activeItems.filter((i) => !i.requirements?.length).length,
      },
      categories: { all: activeItems.length },
    };
    for (const p of PLACES) {
      c.places[p] = activeItems.filter(
        (i) => !i.location.length || i.location.includes(p)
      ).length;
    }
    for (const m of ALL_MENUS) {
      c.menus[m] = activeItems.filter((i) => i.menu === m).length;
    }
    for (const e of ENERGIES) {
      c.energies[e] = activeItems.filter((i) => i.energy.includes(e)).length;
    }
    for (const t of TIMES) {
      c.times[t] = activeItems.filter((i) => i.time === t).length;
    }
    for (const n of NEEDS) {
      c.needs[n] = activeItems.filter((i) => i.need.includes(n)).length;
    }
    for (const cost of COSTS) {
      c.costs[cost] = activeItems.filter((i) => i.cost === cost).length;
    }
    for (const req of REQUIREMENTS) {
      c.requirements[req] = activeItems.filter((i) =>
        (i.requirements || []).includes(req)
      ).length;
    }
    for (const cat of CATEGORIES) {
      const menuSet = new Set(cat.menus.map((m) => m.value));
      c.categories[cat.id] = activeItems.filter((i) => menuSet.has(i.menu)).length;
    }
    return c;
  }, [activeItems]);

  const shown = useMemo(() => {
    return activeItems.filter((i) => {
      if (where !== "Anywhere" && i.location.length && !i.location.includes(where)) {
        return false;
      }
      if (menu !== "All menus" && i.menu !== menu) {
        return false;
      }
      if (categoryTab !== "all") {
        const cat = getCategoryForMenu(i.menu);
        if (cat.id !== categoryTab) return false;
      }
      if (energyFilter !== "All" && !i.energy.includes(energyFilter)) {
        return false;
      }
      if (timeFilter !== "All" && i.time !== timeFilter) {
        return false;
      }
      if (needFilter !== "All" && !i.need.includes(needFilter)) {
        return false;
      }
      if (costFilter !== "All" && i.cost !== costFilter) {
        return false;
      }
      if (reqFilter === "None" && i.requirements?.length) {
        return false;
      }
      if (
        reqFilter !== "All" &&
        reqFilter !== "None" &&
        !(i.requirements || []).includes(reqFilter)
      ) {
        return false;
      }
      if (query.trim()) {
        const hay = [
          i.activity,
          i.description,
          i.menu,
          i.time,
          i.cost,
          ...i.location,
          ...i.energy,
          ...i.need,
          ...(i.requirements || []),
        ]
          .filter(Boolean)
          .join(" ")
          .toLowerCase();
        if (!hay.includes(query.trim().toLowerCase())) return false;
      }
      return true;
    });
  }, [
    activeItems,
    where,
    menu,
    categoryTab,
    energyFilter,
    timeFilter,
    needFilter,
    costFilter,
    reqFilter,
    query,
  ]);

  const groupedSections = useMemo(() => {
    const sections = CATEGORIES.map((cat) => {
      const menuSet = new Set(cat.menus.map((m) => m.value));
      return {
        ...cat,
        items: shown.filter((i) => menuSet.has(i.menu)),
      };
    }).filter((s) => s.items.length > 0);

    const knownMenus = new Set(ALL_MENUS);
    const otherItems = shown.filter((i) => !knownMenus.has(i.menu));
    if (otherItems.length > 0) {
      sections.push({
        id: "other",
        label: "Uncategorized",
        description: "Ideas that haven't been placed into a menu yet.",
        icon: Layers,
        badgeBg: "bg-stone-100",
        badgeText: "text-stone-700",
        dot: "bg-stone-500",
        border: "border-stone-200",
        items: otherItems,
      });
    }
    return sections;
  }, [shown]);

  const hasActiveFilters =
    where !== "Anywhere" ||
    menu !== "All menus" ||
    categoryTab !== "all" ||
    energyFilter !== "All" ||
    timeFilter !== "All" ||
    needFilter !== "All" ||
    costFilter !== "All" ||
    reqFilter !== "All" ||
    query.trim() !== "";

  const resetFilters = () => {
    setWhere("Anywhere");
    setMenu("All menus");
    setCategoryTab("all");
    setEnergyFilter("All");
    setTimeFilter("All");
    setNeedFilter("All");
    setCostFilter("All");
    setReqFilter("All");
    setQuery("");
  };

  const rollSurprise = () => {
    if (!shown.length) return;
    const pool =
      shown.length > 1 && spotlight
        ? shown.filter((i) => i.id !== spotlight.id)
        : shown;
    const pick = pool[Math.floor(Math.random() * pool.length)];
    setSpotlight(pick);
  };

  const placeOptions = [
    { value: "Anywhere", label: "Anywhere", icon: Sparkles },
    { value: "Home", label: "Home", icon: Home },
    { value: "Office", label: "Office", icon: Briefcase },
    { value: "Outside", label: "Outside", icon: Trees },
  ];

  const menuFilterGroups = [
    {
      label: "Overview",
      options: [{ value: "All menus", label: "All menus", icon: LayoutGrid }],
    },
    ...CATEGORIES.map((c) => ({
      label: c.label,
      dot: c.dot,
      options: c.menus.map((m) => ({
        value: m.value,
        label: m.value,
        hint: m.hint,
        dot: c.dot,
      })),
    })),
  ];

  const modalMenuGroups = CATEGORIES.map((c) => ({
    label: c.label,
    dot: c.dot,
    options: c.menus.map((m) => ({
      value: m.value,
      label: m.value,
      hint: m.hint,
      dot: c.dot,
    })),
  }));

  const energyOptions = [
    { value: "All", label: "Any energy", icon: Zap },
    ...ENERGIES.map((e) => ({ value: e, label: `${e} energy`, icon: Zap })),
  ];

  const timeOptions = [
    { value: "All", label: "Any duration", icon: Clock },
    ...TIMES.map((t) => ({ value: t, label: t, icon: Clock })),
  ];

  const needOptions = [
    { value: "All", label: "Any need", icon: Tag },
    ...NEEDS.map((n) => ({ value: n, label: n, icon: Tag })),
  ];

  const costOptions = [
    { value: "All", label: "Any cost", icon: Wallet },
    ...COSTS.map((c) => ({ value: c, label: c, icon: Wallet })),
  ];

  const reqOptions = [
    { value: "All", label: "Any requirements", icon: Info },
    { value: "None", label: "No special requirements", icon: Sparkles },
    ...REQUIREMENTS.map((r) => ({ value: r, label: r, icon: Info })),
  ];

  const modalTimeOptions = [
    { value: "", label: "Not set", icon: Clock },
    ...TIMES.map((t) => ({ value: t, label: t, icon: Clock })),
  ];

  const modalCostOptions = [
    { value: "", label: "Not set", icon: Wallet },
    ...COSTS.map((c) => ({ value: c, label: c, icon: Wallet })),
  ];

  if (busy) {
    return (
      <main className="grid min-h-dvh place-items-center px-5">
        <div className="flex items-center gap-3 rounded-full border border-[#e8e1d7] bg-white px-5 py-3 text-sm font-semibold text-stone-700 shadow-sm">
          <LoaderCircle className="animate-spin text-[#d95d39]" size={18} />
          Opening your menu…
        </div>
      </main>
    );
  }

  if (!auth) {
    return (
      <main className="grid min-h-dvh place-items-center px-5 py-12">
        <section className="w-full max-w-md rounded-[2rem] border border-[#e8e1d7] bg-white p-9 shadow-2xl shadow-stone-900/10">
          <Brand subtitle />
          <div className="mt-10 inline-flex items-center gap-2 rounded-full bg-[#fff1eb] px-3.5 py-1.5 text-xs font-bold uppercase tracking-[0.16em] text-[#b84321]">
            <Sun size={14} /> Personal Dopamine Index
          </div>
          <h1 className="font-display mt-4 text-5xl leading-[0.98] tracking-tight text-stone-900">
            A life worth <span className="italic text-[#d95d39]">exploring.</span>
          </h1>
          <p className="mt-4 text-sm leading-6 text-stone-600">
            Your private, Notion-synced menu of small joys, gentle resets, solo dates, and deep dives.
          </p>
          <form
            className="mt-7 space-y-3"
            onSubmit={async (e) => {
              e.preventDefault();
              setError("");
              try {
                await api("/api/login", {
                  method: "POST",
                  body: JSON.stringify({
                    password: new FormData(e.currentTarget).get("password"),
                  }),
                });
                location.reload();
              } catch (err) {
                setError(err.message);
              }
            }}
          >
            <div className="relative">
              <input
                autoFocus
                required
                type={showPw ? "text" : "password"}
                name="password"
                placeholder="Enter your password"
                className="w-full rounded-2xl border border-[#e8e1d7] bg-[#faf7f2]/60 px-4 py-3.5 pr-11 text-sm outline-none transition focus:border-[#d95d39] focus:bg-white focus:ring-4 focus:ring-[#d95d39]/15"
              />
              <button
                type="button"
                aria-label={showPw ? "Hide password" : "Show password"}
                onClick={() => setShowPw((v) => !v)}
                className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-stone-400 hover:text-stone-700"
              >
                {showPw ? <EyeOff size={17} /> : <Eye size={17} />}
              </button>
            </div>
            <button className="w-full rounded-2xl bg-[#d95d39] px-5 py-3.5 text-sm font-bold text-white shadow-lg shadow-[#d95d39]/25 transition hover:bg-[#b84321]">
              Unlock my menu
            </button>
          </form>
          {error && (
            <p className="mt-3 rounded-xl bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700">
              {error}
            </p>
          )}
          <div className="mt-8 flex items-center gap-2 border-t border-[#e8e1d7] pt-5 text-xs text-stone-500">
            <LockKeyhole size={14} className="text-[#d95d39]" />
            Private session · Synced with Notion
          </div>
        </section>
      </main>
    );
  }

  const renderCard = (i) => {
    const cat = getCategoryForMenu(i.menu);
    const isExpanded = expandedCards.has(i.id);
    const extraNeeds = i.need.slice(3);
    const hasDetails =
      Boolean(i.cost) ||
      (i.requirements && i.requirements.length > 0) ||
      extraNeeds.length > 0;

    return (
      <article
        key={i.id}
        className="card group flex min-h-52 flex-col rounded-[1.5rem] border border-[#e8e1d7] bg-white p-5 hover:border-stone-300"
      >
        <div className="flex items-center justify-between gap-2">
          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold ${cat.badgeBg} ${cat.badgeText}`}
          >
            <span className={`h-1.5 w-1.5 rounded-full ${cat.dot}`} />
            {i.menu || "Unsorted"}
          </span>
          <div className="flex items-center gap-1">
            {hasDetails && (
              <button
                type="button"
                aria-expanded={isExpanded}
                aria-label={isExpanded ? "Hide details" : "Show details"}
                onClick={() => toggleCardDetails(i.id)}
                className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold transition ${
                  isExpanded
                    ? "bg-[#fff1eb] text-[#b84321]"
                    : "text-stone-400 hover:bg-stone-100 hover:text-stone-700"
                }`}
              >
                <Info size={13} />
                <span>Details</span>
              </button>
            )}
            <button
              aria-label="Edit idea"
              onClick={() => openModalFor(i)}
              className="rounded-full p-2 text-stone-400 transition hover:bg-[#fff1eb] hover:text-[#b84321]"
            >
              <Pencil size={15} />
            </button>
            <button
              aria-label="Archive idea"
              onClick={async () => {
                try {
                  await api(`/api/items/${i.id}`, { method: "DELETE" });
                  setItems(items.filter((x) => x.id !== i.id));
                  if (spotlight?.id === i.id) setSpotlight(null);
                  showToast("Archived. You can restore it in Notion.");
                } catch (e) {
                  setError(e.message);
                }
              }}
              className="rounded-full p-2 text-stone-400 transition hover:bg-stone-100 hover:text-stone-700"
            >
              <Archive size={15} />
            </button>
          </div>
        </div>

        <h3 className="mt-3.5 text-lg font-bold leading-snug tracking-tight text-stone-900">
          {i.activity}
        </h3>

        {i.description && (
          <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-stone-600">
            {i.description}
          </p>
        )}

        <div className="mt-auto flex flex-wrap gap-1.5 pt-5">
          {i.time && (
            <span className="inline-flex items-center gap-1 rounded-full border border-[#e8e1d7] bg-[#faf7f2] px-2.5 py-1 text-[11px] font-semibold text-stone-700">
              <Clock size={11} className="text-[#d95d39]" />
              {i.time}
            </span>
          )}
          {i.energy.map((e) => (
            <span
              key={e}
              className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-1 text-[11px] font-semibold text-amber-800"
            >
              <Zap size={11} />
              {e}
            </span>
          ))}
          {i.location.map((l) => (
            <span
              key={l}
              className="rounded-full bg-stone-100 px-2.5 py-1 text-[11px] font-medium text-stone-600"
            >
              {l}
            </span>
          ))}
          {i.need.slice(0, 3).map((n) => (
            <span
              key={n}
              className="rounded-full bg-stone-100 px-2.5 py-1 text-[11px] text-stone-500"
            >
              {n}
            </span>
          ))}
        </div>

        {isExpanded && hasDetails && (
          <div className="mt-3.5 space-y-2 border-t border-[#e8e1d7] pt-3 text-xs">
            {i.cost && (
              <div className="flex items-center gap-2 text-stone-600">
                <Wallet size={12} className="shrink-0 text-[#d95d39]" />
                <span className="font-semibold text-stone-700">Cost:</span>
                <span className="rounded-full bg-[#faf7f2] px-2 py-0.5 font-medium text-stone-700">
                  {i.cost}
                </span>
              </div>
            )}
            {extraNeeds.length > 0 && (
              <div className="flex flex-wrap items-center gap-1.5 text-stone-600">
                <Tag size={12} className="shrink-0 text-[#d95d39]" />
                <span className="font-semibold text-stone-700">More needs:</span>
                {extraNeeds.map((n) => (
                  <span
                    key={n}
                    className="rounded-full bg-stone-100 px-2 py-0.5 text-[11px] text-stone-600"
                  >
                    {n}
                  </span>
                ))}
              </div>
            )}
            {i.requirements && i.requirements.length > 0 && (
              <div className="flex flex-wrap items-center gap-1.5 text-stone-600">
                <span className="font-semibold text-stone-700">Requirements:</span>
                {i.requirements.map((req) => (
                  <span
                    key={req}
                    className="rounded-full border border-[#e8e1d7] bg-[#faf7f2] px-2 py-0.5 text-[11px] text-stone-700"
                  >
                    {req}
                  </span>
                ))}
              </div>
            )}
          </div>
        )}
      </article>
    );
  };

  return (
    <div className="min-h-dvh">
      <header className="sticky top-0 z-30 border-b border-[#e8e1d7]/80 bg-[#faf7f2]/85 backdrop-blur-md">
        <div className="mx-auto flex h-[74px] max-w-[1320px] items-center justify-between gap-4 px-5 sm:px-8">
          <Brand subtitle />
          <div className="flex items-center gap-2.5">
            <div className="hidden items-center rounded-full border border-[#e8e1d7] bg-white p-1 sm:flex">
              <button
                type="button"
                onClick={() => setViewMode("grouped")}
                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold transition ${
                  viewMode === "grouped"
                    ? "bg-stone-900 text-white"
                    : "text-stone-600 hover:text-stone-900"
                }`}
              >
                <Layers size={13} /> Categorized
              </button>
              <button
                type="button"
                onClick={() => setViewMode("grid")}
                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold transition ${
                  viewMode === "grid"
                    ? "bg-stone-900 text-white"
                    : "text-stone-600 hover:text-stone-900"
                }`}
              >
                <LayoutGrid size={13} /> Grid
              </button>
            </div>

            <button
              onClick={() => openModalFor(null)}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#d95d39] px-4 py-2 text-xs font-bold text-white shadow-md shadow-[#d95d39]/20 transition hover:bg-[#b84321] sm:text-sm"
            >
              <Plus size={16} /> Add idea
            </button>

            <button
              onClick={async () => {
                await api("/api/logout", { method: "POST" });
                location.reload();
              }}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#e8e1d7] bg-white px-3.5 py-2 text-xs font-semibold text-stone-700 transition hover:bg-stone-50 sm:text-sm"
            >
              <LockKeyhole size={14} /> Lock
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[1320px] px-5 pb-20 sm:px-8">
        {/* Hero + Interactive Spotlight */}
        <section className="grid items-center gap-8 py-10 md:grid-cols-[1.15fr_.85fr] md:py-14">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-[#f3d4c8] bg-[#fff1eb] px-3.5 py-1.5 text-xs font-bold text-[#b84321]">
              <Sparkles size={14} /> {activeItems.length} possibilities across 4 categories
            </div>
            <h1 className="font-display mt-5 max-w-2xl text-5xl leading-[0.95] tracking-tight text-stone-900 sm:text-6xl lg:text-7xl">
              What would feel good{" "}
              <span className="italic text-[#d95d39]">right now?</span>
            </h1>
            <p className="mt-4 max-w-xl text-base leading-7 text-stone-600">
              Filter by where you are, your energy, or what kind of moment you need. Everything stays synced with your Notion menu.
            </p>
          </div>

          <aside className="relative overflow-hidden rounded-[1.75rem] bg-gradient-to-br from-[#231f1e] via-[#2d2624] to-[#3f2c25] p-7 text-white shadow-2xl shadow-stone-900/15">
            <div className="absolute -right-10 -top-12 h-44 w-44 rounded-full bg-[#d95d39]/25 blur-2xl" />
            <div className="relative flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#f7b299]">
                {spotlight ? "Today's Spotlight" : "Decision Helper"}
              </span>
              <button
                type="button"
                onClick={rollSurprise}
                disabled={!shown.length}
                className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3.5 py-1.5 text-xs font-bold text-white backdrop-blur transition hover:bg-white/25 disabled:opacity-40"
              >
                <Shuffle size={13} /> {spotlight ? "Roll again" : "Surprise me"}
              </button>
            </div>

            {spotlight ? (
              <div className="relative mt-4">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-block rounded-full bg-[#d95d39]/30 px-2.5 py-0.5 text-[11px] font-semibold text-[#ffd8c9]">
                    {spotlight.menu || "Possibility"}
                  </span>
                  {spotlight.time && (
                    <span className="inline-block rounded-full bg-white/10 px-2.5 py-0.5 text-[11px] text-stone-200">
                      {spotlight.time}
                    </span>
                  )}
                  {spotlight.cost && (
                    <span className="inline-block rounded-full bg-white/10 px-2.5 py-0.5 text-[11px] text-stone-200">
                      Cost: {spotlight.cost}
                    </span>
                  )}
                </div>
                <h2 className="mt-2.5 text-2xl font-bold leading-snug">
                  {spotlight.activity}
                </h2>
                {spotlight.description && (
                  <p className="mt-2 line-clamp-2 text-sm text-stone-300">
                    {spotlight.description}
                  </p>
                )}
                {spotlight.requirements && spotlight.requirements.length > 0 && (
                  <p className="mt-2 text-xs text-stone-300">
                    Needs: {spotlight.requirements.join(", ")}
                  </p>
                )}
                <div className="mt-5 flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => openModalFor(spotlight)}
                    className="rounded-xl bg-white px-3.5 py-2 text-xs font-bold text-stone-900 transition hover:bg-stone-100"
                  >
                    Edit idea
                  </button>
                  <button
                    type="button"
                    onClick={() => setSpotlight(null)}
                    className="rounded-xl px-3 py-2 text-xs font-semibold text-stone-300 hover:text-white"
                  >
                    Clear
                  </button>
                </div>
              </div>
            ) : (
              <div className="relative mt-4">
                <p className="font-display text-3xl leading-snug text-white">
                  “Rest counts. Fun counts. A small thing can be enough.”
                </p>
                <p className="mt-3 text-sm text-stone-300">
                  Stuck choosing? Hit <strong className="text-white">Surprise me</strong> to pick an idea from your current filters.
                </p>
              </div>
            )}
          </aside>
        </section>

        {/* Category Tabs */}
        <section className="mb-5 flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setCategoryTab("all")}
            className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-xs font-bold transition ${
              categoryTab === "all"
                ? "border-stone-900 bg-stone-900 text-white"
                : "border-[#e8e1d7] bg-white text-stone-700 hover:border-stone-300"
            }`}
          >
            All Categories
            <span
              className={`rounded-full px-2 py-0.5 text-[11px] ${
                categoryTab === "all"
                  ? "bg-white/20 text-white"
                  : "bg-stone-100 text-stone-600"
              }`}
            >
              {counts.categories.all}
            </span>
          </button>

          {CATEGORIES.map((cat) => {
            const CatIcon = cat.icon;
            const active = categoryTab === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setCategoryTab(active ? "all" : cat.id)}
                className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-xs font-bold transition ${
                  active
                    ? `${cat.badgeBg} ${cat.badgeText} ${cat.border}`
                    : "border-[#e8e1d7] bg-white text-stone-700 hover:border-stone-300"
                }`}
              >
                <CatIcon size={13} />
                {cat.label}
                <span
                  className={`rounded-full px-2 py-0.5 text-[11px] ${
                    active ? "bg-white/80 text-stone-900" : "bg-stone-100 text-stone-500"
                  }`}
                >
                  {counts.categories[cat.id] || 0}
                </span>
              </button>
            );
          })}
        </section>

        {/* Unified Filter Bar with Custom Dropdowns */}
        <section className="space-y-3 rounded-[1.5rem] border border-[#e8e1d7] bg-white p-4 shadow-sm">
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-[1.6fr_1fr_1.15fr_auto]">
            <label className="relative block">
              <span className="mb-1.5 block text-xs font-bold text-stone-500">
                Search your menu
              </span>
              <Search
                className="pointer-events-none absolute bottom-3 left-3.5 text-stone-400"
                size={16}
              />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search activity, mood, cost, headphones, home…"
                className="w-full rounded-2xl border border-[#e8e1d7] bg-[#faf7f2]/50 py-2.5 pl-10 pr-3 text-sm outline-none transition focus:border-[#d95d39] focus:bg-white focus:ring-4 focus:ring-[#d95d39]/15"
              />
            </label>

            <SelectDropdown
              label="Where are you?"
              icon={MapPin}
              value={where}
              onChange={setWhere}
              options={placeOptions}
              counts={counts.places}
            />

            <SelectDropdown
              label="Explore a menu"
              icon={Layers}
              value={menu}
              onChange={setMenu}
              groups={menuFilterGroups}
              counts={counts.menus}
            />

            <div className="flex items-end">
              {hasActiveFilters ? (
                <button
                  type="button"
                  onClick={resetFilters}
                  className="inline-flex h-[42px] w-full items-center justify-center gap-1.5 rounded-2xl border border-[#e8e1d7] bg-[#faf7f2] px-4 text-xs font-bold text-stone-700 transition hover:bg-stone-100"
                >
                  <RotateCcw size={14} /> Reset
                </button>
              ) : (
                <button
                  type="button"
                  onClick={rollSurprise}
                  disabled={!shown.length}
                  className="inline-flex h-[42px] w-full items-center justify-center gap-1.5 rounded-2xl bg-stone-900 px-4 text-xs font-bold text-white transition hover:bg-stone-800 disabled:opacity-40"
                >
                  <Shuffle size={14} /> Pick one
                </button>
              )}
            </div>
          </div>

          <div className="grid gap-3 border-t border-[#e8e1d7]/70 pt-3 sm:grid-cols-2 lg:grid-cols-5">
            <SelectDropdown
              label="Energy"
              icon={Zap}
              value={energyFilter}
              onChange={setEnergyFilter}
              options={energyOptions}
              counts={counts.energies}
            />

            <SelectDropdown
              label="Time"
              icon={Clock}
              value={timeFilter}
              onChange={setTimeFilter}
              options={timeOptions}
              counts={counts.times}
            />

            <SelectDropdown
              label="Need"
              icon={Tag}
              value={needFilter}
              onChange={setNeedFilter}
              options={needOptions}
              counts={counts.needs}
            />

            <SelectDropdown
              label="Cost"
              icon={Wallet}
              value={costFilter}
              onChange={setCostFilter}
              options={costOptions}
              counts={counts.costs}
            />

            <SelectDropdown
              label="Requirements"
              icon={Info}
              value={reqFilter}
              onChange={setReqFilter}
              options={reqOptions}
              counts={counts.requirements}
            />
          </div>
        </section>

        {!configured && (
          <p className="mt-4 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
            Notion sync needs setup in your local <code>.env</code> file.
          </p>
        )}

        {/* Results */}
        <section className="mt-10">
          <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="text-2xl font-bold tracking-tight text-stone-900">
                {where === "Anywhere" ? "Your possibilities" : `Ideas for ${where}`}
              </h2>
              <p className="mt-0.5 text-sm text-stone-500">
                Showing {shown.length} of {activeItems.length} active ideas
              </p>
            </div>
            <div className="flex items-center gap-2 sm:hidden">
              <button
                type="button"
                onClick={() =>
                  setViewMode(viewMode === "grouped" ? "grid" : "grouped")
                }
                className="inline-flex items-center gap-1.5 rounded-full border border-[#e8e1d7] bg-white px-3.5 py-1.5 text-xs font-bold text-stone-700"
              >
                {viewMode === "grouped" ? (
                  <>
                    <LayoutGrid size={13} /> Grid view
                  </>
                ) : (
                  <>
                    <Layers size={13} /> Categorized
                  </>
                )}
              </button>
            </div>
          </div>

          {!shown.length ? (
            <div className="rounded-3xl border border-dashed border-[#d9cfc1] bg-white/70 px-6 py-16 text-center">
              <UtensilsCrossed className="mx-auto text-[#d95d39]" size={28} />
              <h3 className="mt-4 text-xl font-bold text-stone-900">
                No ideas match this moment
              </h3>
              <p className="mt-2 text-sm text-stone-600">
                Try clearing a filter, switching places, or adding a new possibility.
              </p>
              <div className="mt-6 flex justify-center gap-3">
                {hasActiveFilters && (
                  <button
                    type="button"
                    onClick={resetFilters}
                    className="rounded-full border border-[#e8e1d7] bg-white px-5 py-2.5 text-xs font-bold text-stone-700"
                  >
                    Clear filters
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => openModalFor(null)}
                  className="rounded-full bg-[#d95d39] px-5 py-2.5 text-xs font-bold text-white"
                >
                  Add an idea
                </button>
              </div>
            </div>
          ) : viewMode === "grouped" ? (
            <div className="space-y-10">
              {groupedSections.map((section) => {
                const SectionIcon = section.icon;
                return (
                  <div key={section.id}>
                    <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-[#e8e1d7] pb-3">
                      <div className="flex items-center gap-3">
                        <span
                          className={`grid h-9 w-9 place-items-center rounded-xl ${section.badgeBg} ${section.badgeText}`}
                        >
                          <SectionIcon size={17} />
                        </span>
                        <div>
                          <div className="flex items-center gap-2">
                            <h3 className="text-lg font-bold text-stone-900">
                              {section.label}
                            </h3>
                            <span className="rounded-full bg-stone-100 px-2.5 py-0.5 text-xs font-bold text-stone-600">
                              {section.items.length}
                            </span>
                          </div>
                          <p className="text-xs text-stone-500">
                            {section.description}
                          </p>
                        </div>
                      </div>
                    </div>
                    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                      {section.items.map(renderCard)}
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {shown.map(renderCard)}
            </div>
          )}
        </section>

        <footer className="mt-16 flex flex-wrap items-center justify-between gap-4 border-t border-[#e8e1d7] py-6 text-xs text-stone-500">
          <span>Dopa Menu · Made for a life worth exploring</span>
          <a
            className="inline-flex items-center gap-1.5 font-semibold text-stone-600 hover:text-[#b84321]"
            href="https://www.notion.so"
            target="_blank"
            rel="noreferrer"
          >
            <BookOpen size={14} /> Open Notion workspace
          </a>
        </footer>
      </main>

      {error && (
        <div
          role="alert"
          className="fixed bottom-5 left-1/2 z-50 flex -translate-x-1/2 items-center gap-3 rounded-2xl bg-red-900 px-5 py-3 text-sm font-medium text-white shadow-xl"
        >
          <span>{error}</span>
          <button
            type="button"
            aria-label="Dismiss error"
            onClick={() => setError("")}
          >
            <X size={15} />
          </button>
        </div>
      )}

      {toast && (
        <div
          role="status"
          className="fixed bottom-5 left-1/2 z-40 -translate-x-1/2 rounded-2xl bg-stone-900 px-5 py-3 text-sm font-semibold text-white shadow-xl"
        >
          {toast}
        </div>
      )}

      <dialog
        ref={dialogRef}
        aria-labelledby="idea-dialog-title"
        onClose={() => setModal(false)}
        className="mx-auto my-auto"
      >
        {modal && (
          <form onSubmit={save} className="space-y-5 p-7">
            <div className="flex items-center justify-between border-b border-[#e8e1d7] pb-4">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#b84321]">
                  {edit?.id ? "Update entry" : "New entry"}
                </p>
                <h2 id="idea-dialog-title" className="text-2xl font-bold text-stone-900">
                  {edit?.id ? "Edit this idea" : "Add a possibility"}
                </h2>
              </div>
              <button
                type="button"
                aria-label="Close dialog"
                onClick={() => setModal(false)}
                className="rounded-full p-2 text-stone-400 hover:bg-stone-100 hover:text-stone-700"
              >
                <X size={18} />
              </button>
            </div>

            <label className="block text-sm font-semibold text-stone-800">
              Activity
              <input
                autoFocus
                required
                name="activity"
                defaultValue={edit?.activity || ""}
                className="mt-1.5 w-full rounded-2xl border border-[#e8e1d7] bg-[#faf7f2]/50 px-3.5 py-2.5 text-sm outline-none focus:border-[#d95d39] focus:bg-white focus:ring-4 focus:ring-[#d95d39]/15"
                placeholder="Something you might enjoy"
              />
            </label>

            <label className="block text-sm font-semibold text-stone-800">
              A note, if useful
              <textarea
                name="description"
                defaultValue={edit?.description || ""}
                rows="2"
                placeholder="Optional context, link, or reminder…"
                className="mt-1.5 w-full rounded-2xl border border-[#e8e1d7] bg-[#faf7f2]/50 px-3.5 py-2.5 text-sm outline-none focus:border-[#d95d39] focus:bg-white focus:ring-4 focus:ring-[#d95d39]/15"
              />
            </label>

            <div className="grid gap-4 sm:grid-cols-2">
              <SelectDropdown
                label="Category / Menu"
                icon={Layers}
                name="menu"
                value={modalMenu}
                onChange={setModalMenu}
                groups={modalMenuGroups}
              />
              <SelectDropdown
                label="Time needed"
                icon={Clock}
                name="time"
                value={modalTime}
                onChange={setModalTime}
                options={modalTimeOptions}
              />
            </div>

            {[
              [
                "Where can you do it?",
                mergeKnownAndCustom(PLACES, modalLocation),
                modalLocation,
                setModalLocation,
              ],
              [
                "Energy level",
                mergeKnownAndCustom(ENERGIES, modalEnergy),
                modalEnergy,
                setModalEnergy,
              ],
              [
                "What do you need?",
                mergeKnownAndCustom(NEEDS, modalNeed),
                modalNeed,
                setModalNeed,
              ],
            ].map(([title, opts, selectedList, setter]) => (
              <fieldset key={title}>
                <legend className="mb-2 text-xs font-bold uppercase tracking-wider text-stone-500">
                  {title}
                </legend>
                <div className="flex flex-wrap gap-2">
                  {opts.map((x) => {
                    const checked = selectedList.includes(x);
                    return (
                      <button
                        key={x}
                        type="button"
                        aria-pressed={checked}
                        onClick={() => toggleMulti(setter, x)}
                        className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold transition ${
                          checked
                            ? "border-[#d95d39] bg-[#fff1eb] text-[#b84321]"
                            : "border-[#e8e1d7] bg-white text-stone-700 hover:border-stone-300"
                        }`}
                      >
                        {x}
                      </button>
                    );
                  })}
                </div>
              </fieldset>
            ))}

            <details className="rounded-2xl border border-[#e8e1d7] bg-[#faf7f2]/50 px-4 py-3">
              <summary className="flex cursor-pointer list-none items-center justify-between text-xs font-bold uppercase tracking-wider text-stone-600">
                <span>More details (Cost & Requirements)</span>
                <span className="rounded-full bg-white px-2.5 py-0.5 text-[11px] font-semibold normal-case tracking-normal text-stone-500">
                  {[
                    modalCost ? `Cost: ${modalCost}` : null,
                    modalRequirements.length
                      ? `${modalRequirements.length} req${modalRequirements.length === 1 ? "" : "s"}`
                      : null,
                  ]
                    .filter(Boolean)
                    .join(" · ") || "Optional"}
                </span>
              </summary>

              <div className="mt-4 space-y-4">
                <SelectDropdown
                  label="Approximate cost"
                  icon={Wallet}
                  name="cost"
                  value={modalCost}
                  onChange={setModalCost}
                  options={modalCostOptions}
                />

                <fieldset>
                  <legend className="mb-2 text-xs font-bold uppercase tracking-wider text-stone-500">
                    Requirements
                  </legend>
                  <div className="flex flex-wrap gap-1.5">
                    {mergeKnownAndCustom(REQUIREMENTS, modalRequirements).map(
                      (req) => {
                        const checked = modalRequirements.includes(req);
                        return (
                          <button
                            key={req}
                            type="button"
                            aria-pressed={checked}
                            onClick={() => toggleMulti(setModalRequirements, req)}
                            className={`rounded-full border px-3 py-1 text-xs font-medium transition ${
                              checked
                                ? "border-[#d95d39] bg-[#fff1eb] font-semibold text-[#b84321]"
                                : "border-[#e8e1d7] bg-white text-stone-700 hover:border-stone-300"
                            }`}
                          >
                            {req}
                          </button>
                        );
                      }
                    )}
                  </div>
                </fieldset>
              </div>
            </details>

            <div className="flex justify-end gap-2.5 border-t border-[#e8e1d7] pt-4">
              <button
                type="button"
                onClick={() => setModal(false)}
                className="rounded-2xl border border-[#e8e1d7] px-4 py-2.5 text-sm font-semibold text-stone-700 hover:bg-stone-50"
              >
                Cancel
              </button>
              <button
                disabled={saving}
                className="inline-flex items-center gap-2 rounded-2xl bg-[#d95d39] px-5 py-2.5 text-sm font-bold text-white shadow-md shadow-[#d95d39]/25 hover:bg-[#b84321] disabled:opacity-60"
              >
                {saving ? (
                  <>
                    <LoaderCircle size={16} className="animate-spin" /> Saving…
                  </>
                ) : (
                  <>
                    <Check size={16} /> Save to Notion
                  </>
                )}
              </button>
            </div>
          </form>
        )}
      </dialog>
    </div>
  );
}

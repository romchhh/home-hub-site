"use client";

import React, { useCallback, useLayoutEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSidebar } from "@/lib/admin/SidebarContext";
import AdminLogo from "@/components/admin/AdminLogo";
import {
  ChevronDownIcon,
  GridIcon,
  HorizontaLDots,
  ImageIcon,
  InboxIcon,
  ListIcon,
  OrdersIcon,
  SettingsIcon,
  TableIcon,
} from "@/components/admin/icons";

type NavItem = {
  name: string;
  icon: React.ReactNode;
  path?: string;
  subItems?: { name: string; path: string }[];
};

type SubmenuKey = { type: "main"; index: number };

const navItems: NavItem[] = [
  { icon: <GridIcon />, name: "Dashboard", path: "/admin" },
  {
    name: "Products",
    icon: <TableIcon />,
    subItems: [
      { name: "All products", path: "/admin/products" },
      { name: "Add product", path: "/admin/products/add" },
    ],
  },
  { name: "Categories", icon: <ListIcon />, path: "/admin/categories" },
  { name: "Site content", icon: <ListIcon />, path: "/admin/content" },
  { name: "SEO & tracking", icon: <SettingsIcon />, path: "/admin/seo" },
  { name: "PDF catalogues", icon: <ListIcon />, path: "/admin/catalogs" },
  { name: "Redirects", icon: <ListIcon />, path: "/admin/redirects" },
  { name: "Inquiries", icon: <InboxIcon />, path: "/admin/inquiries" },
  { name: "Orders", icon: <OrdersIcon />, path: "/admin/orders" },
  { name: "Media", icon: <ImageIcon />, path: "/admin/media" },
  { name: "Settings", icon: <SettingsIcon />, path: "/admin/settings" },
];

export default function AppSidebar() {
  const { isExpanded, isMobileOpen, isHovered, setIsHovered } = useSidebar();
  const pathname = usePathname();
  const [manualSubmenu, setManualSubmenu] = useState<SubmenuKey | null>(null);
  const [manualClosed, setManualClosed] = useState(false);
  const [menuPath, setMenuPath] = useState(pathname);
  if (menuPath !== pathname) {
    setMenuPath(pathname);
    setManualSubmenu(null);
    setManualClosed(false);
  }
  const [subMenuHeight, setSubMenuHeight] = useState<Record<string, number>>(
    {},
  );
  const subMenuRefs = useRef<Record<string, HTMLDivElement | null>>({});

  const isActive = useCallback(
    (path: string) => {
      if (path === "/admin") return pathname === "/admin";
      return pathname === path || pathname.startsWith(`${path}/`);
    },
    [pathname],
  );

  let routeSubmenuIndex: number | null = null;
  for (let index = 0; index < navItems.length; index += 1) {
    const nav = navItems[index];
    if (nav.subItems?.some((sub) => isActive(sub.path))) {
      routeSubmenuIndex = index;
      break;
    }
  }

  const openIndex = manualClosed
    ? null
    : (manualSubmenu?.index ?? routeSubmenuIndex);

  const showLabel = isExpanded || isHovered || isMobileOpen;

  useLayoutEffect(() => {
    if (openIndex === null || !showLabel) return;
    const key = `main-${openIndex}`;
    const el = subMenuRefs.current[key];
    if (!el) return;
    const next = el.scrollHeight || 0;
    setSubMenuHeight((prev) => {
      if (prev[key] === next) return prev;
      return { ...prev, [key]: next };
    });
  }, [openIndex, showLabel]);

  const handleSubmenuToggle = (index: number) => {
    const isOpen = openIndex === index;
    if (isOpen) {
      setManualClosed(true);
      setManualSubmenu(null);
      return;
    }
    setManualClosed(false);
    setManualSubmenu({ type: "main", index });
  };

  return (
    <aside
      data-tour="tour-sidebar"
      className={`admin-sidebar fixed top-0 left-0 z-50 flex h-screen flex-col border-r border-gray-200 px-4 text-gray-900 transition-all duration-300 ease-in-out 
        ${isExpanded || isMobileOpen ? "w-[290px]" : isHovered ? "w-[290px]" : "w-[90px]"}
        ${isMobileOpen ? "translate-x-0" : "-translate-x-full"}
        lg:translate-x-0`}
      onMouseEnter={() => !isExpanded && setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <div
        className={`flex py-6 ${!isExpanded && !isHovered ? "lg:justify-center" : "justify-start"}`}
      >
        <AdminLogo showWordmark={showLabel} />
      </div>

      <div className="no-scrollbar flex flex-1 flex-col overflow-y-auto duration-300 ease-linear">
        <nav className="mb-6">
          <div>
            <h2
              className={`mb-3 flex px-1 text-[11px] font-medium tracking-[0.08em] uppercase leading-[20px] text-gray-400 ${
                !isExpanded && !isHovered
                  ? "lg:justify-center"
                  : "justify-start"
              }`}
            >
              {showLabel ? "Menu" : <HorizontaLDots />}
            </h2>
            <ul className="flex flex-col gap-1">
              {navItems.map((nav, index) => (
                <li key={nav.name}>
                  {nav.subItems ? (
                    <>
                      <button
                        type="button"
                        onClick={() => handleSubmenuToggle(index)}
                        className={`menu-item group ${
                          openIndex === index
                            ? "menu-item-active"
                            : "menu-item-inactive"
                        } cursor-pointer ${
                          !isExpanded && !isHovered
                            ? "lg:justify-center"
                            : "lg:justify-start"
                        }`}
                      >
                        <span
                          className={
                            openIndex === index
                              ? "menu-item-icon-active"
                              : "menu-item-icon-inactive"
                          }
                        >
                          {nav.icon}
                        </span>
                        {showLabel && (
                          <span className="menu-item-text">{nav.name}</span>
                        )}
                        {showLabel && (
                          <ChevronDownIcon
                            className={`ml-auto transition-transform duration-200 ${
                              openIndex === index
                                ? "rotate-180 text-brand-500"
                                : ""
                            }`}
                          />
                        )}
                      </button>
                      {showLabel && (
                        <div
                          ref={(el) => {
                            subMenuRefs.current[`main-${index}`] = el;
                          }}
                          className="overflow-hidden transition-all duration-300"
                          style={{
                            height:
                              openIndex === index
                                ? `${subMenuHeight[`main-${index}`] ?? 0}px`
                                : "0px",
                          }}
                        >
                          <ul className="mt-2 ml-9 space-y-1">
                            {nav.subItems.map((sub) => (
                              <li key={sub.path}>
                                <Link
                                  href={sub.path}
                                  className={`menu-dropdown-item ${
                                    isActive(sub.path)
                                      ? "menu-dropdown-item-active"
                                      : "menu-dropdown-item-inactive"
                                  }`}
                                >
                                  {sub.name}
                                </Link>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </>
                  ) : (
                    nav.path && (
                      <Link
                        href={nav.path}
                        className={`menu-item group ${
                          isActive(nav.path)
                            ? "menu-item-active"
                            : "menu-item-inactive"
                        }`}
                      >
                        <span
                          className={
                            isActive(nav.path)
                              ? "menu-item-icon-active"
                              : "menu-item-icon-inactive"
                          }
                        >
                          {nav.icon}
                        </span>
                        {showLabel && (
                          <span className="menu-item-text">{nav.name}</span>
                        )}
                      </Link>
                    )
                  )}
                </li>
              ))}
            </ul>
          </div>
        </nav>
      </div>
    </aside>
  );
}

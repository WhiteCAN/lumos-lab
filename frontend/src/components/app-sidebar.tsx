"use client"

import * as React from "react"

import { LumosAdminMark, LumosLabMark, LumosPhotoMark } from "@/components/brand/lumos-mark"
import { NavMain } from "@/components/nav-main"
import { NavUser } from "@/components/nav-user"
import { TeamSwitcher } from "@/components/team-switcher"
import { TEAM_LINKS } from "@/lib/team-navigation"
import { PageSearch } from "@/components/page-search"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarRail,
  SidebarMenuButton,
  useSidebar,
} from "@/components/ui/sidebar"
import {
  BrainCircuitIcon, BracketsIcon, ChartNoAxesColumnIncreasingIcon,
  Code2Icon, DatabaseIcon, FoldersIcon, FolderTreeIcon, GalleryVerticalEndIcon,
  KeyRoundIcon, NetworkIcon, SearchIcon,
} from "lucide-react"
import { studyCategories, studyPages } from "@/lib/study-pages"

const categoryIcons = [ChartNoAxesColumnIncreasingIcon, Code2Icon, GalleryVerticalEndIcon, KeyRoundIcon,
  DatabaseIcon, DatabaseIcon, NetworkIcon, BracketsIcon, FoldersIcon, FolderTreeIcon, BrainCircuitIcon]
const navMain = studyCategories.map((title, index) => {
  const Icon = categoryIcons[index]
  return { title, icon: <Icon />, items: studyPages.filter((page) => page.category === title)
    .map((page) => ({ title: page.menuTitle, fullTitle: page.title, section: page.section, url: page.href })) }
})

const data = {
  user: {
    name: "Lumos Lab",
    email: "debug mode",
    avatar: "",
  },
  teams: [
    {
      ...TEAM_LINKS.lumosGraphy,
      logo: <LumosPhotoMark className="size-full!" />,
    },
    {
      ...TEAM_LINKS.lumosLab,
      logo: <LumosLabMark className="size-full!" />,
    },
    {
      ...TEAM_LINKS.lumosAdmin,
      logo: <LumosAdminMark className="size-full!" />,
    },
  ],
}

export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
  const [searchOpen, setSearchOpen] = React.useState(false)
  const searchTrigger = React.useRef<HTMLButtonElement>(null)
  const { setOpenMobile } = useSidebar()
  const onSearchOpenChange = React.useCallback((open: boolean) => {
    if (open) setOpenMobile(false)
    setSearchOpen(open)
  }, [setOpenMobile])
  return (
    <>
    <Sidebar collapsible="icon" {...props}>
      <SidebarHeader>
        <TeamSwitcher teams={data.teams} />
        <SidebarMenuButton ref={searchTrigger} tooltip="페이지 검색 (Ctrl/⌘ K)" aria-label="페이지 검색" aria-haspopup="dialog" onClick={() => onSearchOpenChange(true)} className="border border-sidebar-border">
          <SearchIcon /><span>페이지 검색</span><kbd className="ml-auto text-[10px] text-muted-foreground group-data-[collapsible=icon]:hidden">Ctrl/⌘ K</kbd>
        </SidebarMenuButton>
      </SidebarHeader>
      <SidebarContent>
        <NavMain items={navMain} />
      </SidebarContent>
      <SidebarFooter>
        <NavUser user={data.user} />
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
    <PageSearch open={searchOpen} onOpenChange={onSearchOpenChange} triggerRef={searchTrigger} />
    </>
  )
}

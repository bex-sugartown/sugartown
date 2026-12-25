/**
 * Sugartown Design System
 * CMS-agnostic component library
 */

// ── Layout primitives ────────────────────────────────────────────────────────
export { Box } from './components/Box';
export type { BoxProps } from './components/Box';
export { Container } from './components/Container';
export type { ContainerProps, ContainerSize } from './components/Container';
export { Stack } from './components/Stack';
export type { StackProps, StackGap, StackDirection, StackAlign, StackJustify } from './components/Stack';
export { Grid } from './components/Grid';
export type { GridProps, GridSpacing, GridAccentColor } from './components/Grid';
export { Sidebar } from './components/Sidebar';
export type { SidebarProps, SidebarSide, SidebarBreakpoint, SidebarMobileStyle } from './components/Sidebar';
export { Columns } from './components/Columns';
export type { ColumnsProps, ColumnsGap, ColumnsBreakpoint } from './components/Columns';
export { Surface } from './components/Surface';
export type { SurfaceProps, SurfaceElevation } from './components/Surface';
export { Page } from './components/Page';
export type { PageProps } from './components/Page';
export { AppShell } from './components/AppShell';
export type { AppShellProps, AppShellSidebarWidth } from './components/AppShell';

// ── StatTile ─────────────────────────────────────────────────────────────────
export { StatTile } from './components/StatTile';
export type { StatTileProps, StatTileValueSize } from './components/StatTile';

// ── Meter ────────────────────────────────────────────────────────────────────
export { Meter } from './components/Meter';
export type { MeterProps, MeterSegment } from './components/Meter';

// ── Skeleton ─────────────────────────────────────────────────────────────────
export { Skeleton } from './components/Skeleton';
export type { SkeletonProps, SkeletonVariant } from './components/Skeleton';

// ── DescriptionList ──────────────────────────────────────────────────────────
export { DescriptionList } from './components/DescriptionList';
export type { DescriptionListProps, DescriptionItem } from './components/DescriptionList';

// ── List ───────────────────────────────────────────────────────────────────────
export { List, ListItem } from './components/List';
export type { ListProps, ListItemProps, ListRow, ListVariant } from './components/List';

// ── Avatar ───────────────────────────────────────────────────────────────────
export { Avatar } from './components/Avatar';
export type { AvatarProps, AvatarSize } from './components/Avatar';

// ── Form primitives ──────────────────────────────────────────────────────────
export { Label } from './components/Label';
export type { LabelProps } from './components/Label';
export { Input } from './components/Input';
export type { InputProps, InputType } from './components/Input';
export { Textarea } from './components/Textarea';
export type { TextareaProps } from './components/Textarea';
export { HelperText } from './components/HelperText';
export type { HelperTextProps } from './components/HelperText';
export { ErrorMessage } from './components/ErrorMessage';
export type { ErrorMessageProps } from './components/ErrorMessage';
export { Field } from './components/Field';
export type { FieldProps } from './components/Field';

// ── Button ───────────────────────────────────────────────────────────────────
export { Button } from './components/Button';
export type { ButtonProps } from './components/Button';
export { ButtonGroup } from './components/ButtonGroup';
export type { ButtonGroupProps } from './components/ButtonGroup';
export { IconButton } from './components/IconButton';
export type { IconButtonProps } from './components/IconButton';

// ── Breadcrumb ───────────────────────────────────────────────────────────────
export { default as Breadcrumb } from './components/Breadcrumb';
export type { BreadcrumbProps, BreadcrumbItem } from './components/Breadcrumb';

// ── Chip ─────────────────────────────────────────────────────────────────────
export { Chip } from './components/Chip';
export type { ChipProps } from './components/Chip';

// ── FilterBar ─────────────────────────────────────────────────────────────────
export { FilterBar } from './components/FilterBar';
export type { FilterBarProps, FilterModel, FilterFacet, FilterOption } from './components/FilterBar';

// ── Citation ─────────────────────────────────────────────────────────────────
export { CitationMarker, CitationNote, CitationZone } from './components/Citation';
export type { CitationMarkerProps, CitationNoteProps, CitationZoneProps } from './components/Citation';

// ── Card ──────────────────────────────────────────────────────────────────────
export { Card } from './components/Card';
export type { CardProps } from './components/Card';

// ── Table ────────────────────────────────────────────────────────────────────
export { Table, TableWrap } from './components/Table';
export type { TableProps, TableWrapProps } from './components/Table';

// ── Inset (ST-292: replaces Blockquote; variants quote and summary) ─────────
export { Inset } from './components/Inset';
export type { InsetProps, InsetVariant } from './components/Inset';

// ── Callout ──────────────────────────────────────────────────────────────────
export { Callout } from './components/Callout';
export type { CalloutProps } from './components/Callout';

// ── CodeBlock ────────────────────────────────────────────────────────────────
export { CodeBlock, InlineCode } from './components/CodeBlock';
export type { CodeBlockProps, InlineCodeProps } from './components/CodeBlock';

// ── Accordion ────────────────────────────────────────────────────────────────
export { Accordion } from './components/Accordion';
export type { AccordionProps, AccordionItem } from './components/Accordion';

// ── Media ────────────────────────────────────────────────────────────────────
export { Media, parseOverlay, getOverlayStyles, ensureSvgFilter } from './components/Media';
export type { MediaProps, OverlayConfig, DuotonePreset } from './components/Media';
export { MediaLabel } from './components/MediaLabel';
export type { MediaLabelProps } from './components/MediaLabel';

// ── SegmentedControl ─────────────────────────────────────────────────────────
export { SegmentedControl } from './components/SegmentedControl';
export type { SegmentedControlProps, SegmentOption } from './components/SegmentedControl';

// ── ScoreRing ────────────────────────────────────────────────────────────────
export { ScoreRing, scoreCategory } from './components/ScoreRing';
export type { ScoreRingProps, ScoreCategory } from './components/ScoreRing';

// ── Swatch ───────────────────────────────────────────────────────────────────
export { Swatch } from './components/Swatch';
export type { SwatchProps } from './components/Swatch';

// ── IndexCell ────────────────────────────────────────────────────────────────
export { IndexCell } from './components/IndexCell';
export type { IndexCellProps, IndexCellState } from './components/IndexCell';

// ── IndexGroup ───────────────────────────────────────────────────────────────
export { IndexGroup } from './components/IndexGroup';
export type { IndexGroupProps } from './components/IndexGroup';

// ── Link seam (SUG-230) ──────────────────────────────────────────────────────
// Inject the host router's link component once at the app root and every DS
// component below resolves its links through it. Nothing injected = <a href>.
// See CONSUMING.md for the React Router and Next.js wiring.
export { LinkProvider, useLinkComponent, Link, isExternalHref, isFragmentHref } from './link';
export type { LinkComponent, LinkRenderProps, LinkProviderProps, LinkProps } from './link';

// ── useStickyState (SUG-118) ─────────────────────────────────────────────────
export { useStickyState } from './hooks/useStickyState';
export type { StickyState } from './hooks/useStickyState';

// ── SectionLabel (SUG-99) ────────────────────────────────────────────────────
export { SectionLabel } from './components/SectionLabel';
export type { SectionLabelProps, SectionLabelLevel } from './components/SectionLabel';

// ── PageHeader (SUG-157) ─────────────────────────────────────────────────────
export { PageHeader } from './components/PageHeader';
export type { PageHeaderProps } from './components/PageHeader';

// Resolve the field and popup independently. Tree slots retain property clears
// until Tree combines them with the authored node styles.
import { getInlineStyleDeclarations } from '../style/inline-style.engine';
import { inlineStyleText } from '../style/inline-style-layers.engine';
import type { CSSStyle } from '../style/inline-style.types';
import type { TreeSelectEditorElement } from './tree-select-components.types';
import type {
  TreeSelectClassNames, TreeSelectConfig, TreeSelectSemanticInfo, TreeSelectStyles, TreeSelectValue
} from './tree-select.types';

const controlSlots = [
  'root', 'prefix', 'input', 'suffix', 'clear', 'content', 'placeholder', 'item', 'itemContent', 'itemRemove'
] as const;
const popupSlots = ['root', 'item', 'itemTitle', 'itemSwitcher'] as const;

type ResolvedClassNames = Omit<TreeSelectClassNames, 'popup'> & {
  popup: Exclude<TreeSelectClassNames['popup'], string | undefined>;
};

type ResolvedStyles = Omit<TreeSelectStyles<string>, 'popup'> & {
  popup: NonNullable<TreeSelectStyles['popup']>;
};

/** Normalizes the class shorthand without splitting CSS class values. */
function popupClasses(value: TreeSelectClassNames['popup']) {
  return typeof value === 'string' ? { root: value } : value;
}

/** Keeps inherited class names before the local ones. */
function joinClasses(before: string | undefined, after: string | undefined) {
  return [before, after].filter(Boolean).join(' ') || undefined;
}

/** Direct styles override the semantic root within the same layer. */
function mergeTreeSelectStyles(
  inherited: TreeSelectStyles | undefined,
  contextStyle: CSSStyle | undefined,
  local: TreeSelectStyles | undefined,
  direct: CSSStyle | undefined
) {
  const popup = { ...inherited?.popup, ...local?.popup };
  const control = controlSlots.map(slot => {
    const text = slot === 'root' ? inlineStyleText(inherited?.root, contextStyle, local?.root, direct)
      : inlineStyleText(inherited?.[slot], local?.[slot]);
    return [slot, text || undefined];
  });
  const styles: ResolvedStyles = {
    ...Object.fromEntries(control),
    popup
  };

  const popupRootStyle = inlineStyleText(popup.root) || undefined;
  const popupProperties = new Set(Array.from(
    getInlineStyleDeclarations([popupRootStyle]),
    ({ property }) => property
  ));
  const popupHasMaxWidth = popupProperties.has('max-width') || popupProperties.has('max-inline-size');

  return { styles, popupRootStyle, popupHasMaxWidth };
}

/** Merge order follows Ant Design useMergeSemantic. */
export function treeSelectSemantics<ValueType extends TreeSelectValue, Data extends object,
  RootElement extends HTMLElement = HTMLDivElement,
  EditorElement extends TreeSelectEditorElement = HTMLInputElement>(
  context: TreeSelectConfig | undefined,
  info: TreeSelectSemanticInfo<ValueType, Data, RootElement, EditorElement>,
  directStyle: CSSStyle | undefined
) {
  const contextClasses = context?.classNames;
  const inheritedClasses = typeof contextClasses === 'function'
    ? contextClasses<ValueType, Data, RootElement, EditorElement>(info) : contextClasses;
  const authoredClasses = info.props.classNames;
  const localClasses = typeof authoredClasses === 'function' ? authoredClasses(info) : authoredClasses;

  const contextStyles = context?.styles;
  const inheritedStyles = typeof contextStyles === 'function'
    ? contextStyles<ValueType, Data, RootElement, EditorElement>(info) : contextStyles;
  const authoredStyles = info.props.styles;
  const localStyles = typeof authoredStyles === 'function' ? authoredStyles(info) : authoredStyles;

  const inheritedPopupClasses = popupClasses(inheritedClasses?.popup);
  const localPopupClasses = popupClasses(localClasses?.popup);
  const classes: ResolvedClassNames = {
    ...Object.fromEntries(controlSlots.map(slot => [slot, joinClasses(
      inheritedClasses?.[slot],
      localClasses?.[slot]
    )])),
    popup: Object.fromEntries(popupSlots.map(slot => [slot, joinClasses(
      inheritedPopupClasses?.[slot],
      localPopupClasses?.[slot]
    )]))
  };
  const { styles, popupRootStyle, popupHasMaxWidth } = mergeTreeSelectStyles(
    inheritedStyles, context?.style, localStyles, directStyle
  );

  return { classes, styles, popupRootStyle, popupHasMaxWidth };
}

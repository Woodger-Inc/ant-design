/* Ant Design 6.7.4 — MIT; см. LICENSE.ant-design.
 * Affix: reset, fixed position и z-index; корни ограничены :where(.ant-affix-css-var).
 * https://registry.npmjs.org/antd/-/antd-6.7.4.tgz
 * SHA-256: faabef25e55c24ebce25a0c220cf4f79e0f8a60f562f51c3b7d0e6fa97b2d7fb
 */
/** @type {string} */
const css = "/* Ant Design 6.7.4 — MIT; см. LICENSE.ant-design.\n * Affix: reset, fixed position и z-index; корни ограничены :where(.ant-affix-css-var).\n * https://registry.npmjs.org/antd/-/antd-6.7.4.tgz\n * SHA-256: faabef25e55c24ebce25a0c220cf4f79e0f8a60f562f51c3b7d0e6fa97b2d7fb\n */\n.ant-affix:where(.ant-affix-css-var){font-family:var(--ant-font-family);font-size:var(--ant-font-size);box-sizing:border-box;}\n.ant-affix:where(.ant-affix-css-var)::before,.ant-affix:where(.ant-affix-css-var)::after{box-sizing:border-box;}\n.ant-affix:where(.ant-affix-css-var) [class^=\"ant-affix\"],.ant-affix:where(.ant-affix-css-var) [class*=\" ant-affix\"]{box-sizing:border-box;}\n.ant-affix:where(.ant-affix-css-var) [class^=\"ant-affix\"]::before,.ant-affix:where(.ant-affix-css-var) [class*=\" ant-affix\"]::before,.ant-affix:where(.ant-affix-css-var) [class^=\"ant-affix\"]::after,.ant-affix:where(.ant-affix-css-var) [class*=\" ant-affix\"]::after{box-sizing:border-box;}\n.ant-affix:where(.ant-affix-css-var){position:fixed;z-index:var(--ant-affix-z-index-popup);}\n.ant-affix-css-var{--ant-affix-z-index-popup:10;}\n";
export default css;

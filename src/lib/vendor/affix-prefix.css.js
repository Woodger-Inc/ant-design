/* Ant Design 6.7.5 — MIT; см. LICENSE.ant-design.
 * Affix: reset, fixed position и z-index; корни ограничены :where(.ant-affix-css-var).
 * https://registry.npmjs.org/antd/-/antd-6.7.5.tgz
 * SHA-256: 028821f06d66d0c05714d37f6eacf178c37e8223c7945fce15d624523ca2e4ec
 */
/** @type {string} */
const css = "/* Ant Design 6.7.5 — MIT; см. LICENSE.ant-design.\n * Affix: reset, fixed position и z-index; корни ограничены :where(.ant-affix-css-var).\n * https://registry.npmjs.org/antd/-/antd-6.7.5.tgz\n * SHA-256: 028821f06d66d0c05714d37f6eacf178c37e8223c7945fce15d624523ca2e4ec\n */\n.ant-affix:where(.ant-affix-css-var){font-family:var(--ant-font-family);font-size:var(--ant-font-size);box-sizing:border-box;}\n.ant-affix:where(.ant-affix-css-var)::before,.ant-affix:where(.ant-affix-css-var)::after{box-sizing:border-box;}\n.ant-affix:where(.ant-affix-css-var) [class^=\"ant-affix\"],.ant-affix:where(.ant-affix-css-var) [class*=\" ant-affix\"]{box-sizing:border-box;}\n.ant-affix:where(.ant-affix-css-var) [class^=\"ant-affix\"]::before,.ant-affix:where(.ant-affix-css-var) [class*=\" ant-affix\"]::before,.ant-affix:where(.ant-affix-css-var) [class^=\"ant-affix\"]::after,.ant-affix:where(.ant-affix-css-var) [class*=\" ant-affix\"]::after{box-sizing:border-box;}\n.ant-affix:where(.ant-affix-css-var){position:fixed;z-index:var(--ant-affix-z-index-popup);}\n.ant-affix-css-var{--ant-affix-z-index-popup:10;}\n";
export default css;

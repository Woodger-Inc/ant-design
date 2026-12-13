/* Ant Design 6.7.3 — MIT; see LICENSE.ant-design.
 * Wave reset and motion rules for custom provider prefixes.
 * https://registry.npmjs.org/antd/-/antd-6.7.3.tgz
 * SHA-256: f3fd854e5549d0266e6a9be222dcb42e998dc8f01384d077691ae145747fc488
 */
/** @type {string} */
const css = "/* Ant Design 6.7.3 — MIT; see LICENSE.ant-design.\n * Wave reset and motion rules for custom provider prefixes.\n * https://registry.npmjs.org/antd/-/antd-6.7.3.tgz\n * SHA-256: f3fd854e5549d0266e6a9be222dcb42e998dc8f01384d077691ae145747fc488\n */\n.ant-wave{font-family:var(--ant-font-family);font-size:var(--ant-font-size);box-sizing:border-box;}\n.ant-wave::before,.ant-wave::after{box-sizing:border-box;}\n.ant-wave [class^=\"ant-wave\"],.ant-wave [class*=\" ant-wave\"]{box-sizing:border-box;}\n.ant-wave [class^=\"ant-wave\"]::before,.ant-wave [class*=\" ant-wave\"]::before,.ant-wave [class^=\"ant-wave\"]::after,.ant-wave [class*=\" ant-wave\"]::after{box-sizing:border-box;}\n.ant-wave{position:absolute;background:transparent;pointer-events:none;box-sizing:border-box;color:var(--ant-wave-color, var(--ant-color-primary));box-shadow:0 0 0 0 currentcolor;opacity:0.2;}\n.ant-wave.wave-motion-appear{transition:box-shadow 0.4s var(--ant-motion-ease-out-circ),opacity 2s var(--ant-motion-ease-out-circ);}\n.ant-wave.wave-motion-appear-active{box-shadow:0 0 0 6px currentcolor;opacity:0;}\n.ant-wave.wave-motion-appear.wave-quick{transition:box-shadow var(--ant-motion-duration-slow) var(--ant-motion-ease-in-out),opacity var(--ant-motion-duration-slow) var(--ant-motion-ease-in-out);}\n";
export default css;

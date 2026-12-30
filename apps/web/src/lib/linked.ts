/**
 * Waits for the driver to finish with programs that were already handed to `linkProgram`.
 *
 * Asking for LINK_STATUS right away makes the browser's graphics process wait for the
 * compiler, and every window and tab stands still with it: on Windows that can take
 * seconds. With this extension the compiler works on its own threads, and it is asked
 * now and then whether it is done. Without it there is nothing to ask, and the caller
 * finds out the slow way.
 */
export async function whenLinked(
  gl: WebGL2RenderingContext | WebGLRenderingContext,
  programs: readonly WebGLProgram[],
  stale: () => boolean = () => false,
): Promise<void> {
  const parallel = gl.getExtension('KHR_parallel_shader_compile');
  if (!parallel) return;
  const done = (program: WebGLProgram) =>
    Boolean(gl.getProgramParameter(program, parallel.COMPLETION_STATUS_KHR));
  while (!stale() && !gl.isContextLost() && !programs.every(done))
    await new Promise<void>((resolve) => setTimeout(resolve, 12));
}

import { invalidate } from "./router";

export function revalidatePath(_path?: string, _type?: string) {
  void _path;
  void _type;
  invalidate();
}

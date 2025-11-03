import { ProgressBar } from "../ProgressBar";

export default function ProgressBarExample() {
  return (
    <div className="p-4 max-w-md">
      <ProgressBar value={65} label="Course Progress" />
    </div>
  );
}

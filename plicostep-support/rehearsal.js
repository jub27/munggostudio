for (const example of document.querySelectorAll(".rehearsal-demo")) {
  const video = example.querySelector("video");
  const views = example.querySelector(".views");
  const buttons = views.querySelectorAll("button");
  let resumeAt = null;

  video.addEventListener("loadedmetadata", () => {
    if (resumeAt !== null && video.readyState >= HTMLMediaElement.HAVE_METADATA) {
      if (resumeAt > 0) video.currentTime = Math.min(resumeAt, video.duration);
      resumeAt = null;
    }
  });

  for (const button of buttons) {
    button.addEventListener("click", () => {
      if (button.getAttribute("aria-pressed") === "true") return;

      // A second click can arrive before the first video's metadata loads.
      resumeAt = resumeAt ?? video.currentTime;
      const wasPlaying = !video.paused && !video.ended;
      video.preload = "metadata";
      video.poster = button.dataset.poster;
      video.src = button.dataset.video;
      video.load();
      if (wasPlaying) video.play().catch(() => {});

      for (const choice of buttons) {
        choice.setAttribute("aria-pressed", String(choice === button));
      }
    });
  }
  views.hidden = false;
}

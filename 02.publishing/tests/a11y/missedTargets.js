// KWCAG 6.1.3. 중심에서 21px 떨어진 곳을 눌러도 같은 요소가 눌리는지 본다
const missedTargets = (locator) =>
  locator.evaluate((root) =>
    [...root.querySelectorAll('a, button')]
      .filter((el) => el.checkVisibility())
      .filter((el) => {
        el.scrollIntoView({ block: 'center', inline: 'center' });
        const { x, y, width, height } = el.getBoundingClientRect();
        return [-21, 21].some((dx) =>
          [-21, 21].some(
            (dy) =>
              root.ownerDocument
                .elementFromPoint(x + width / 2 + dx, y + height / 2 + dy)
                ?.closest('a, button') !== el,
          ),
        );
      })
      .map((el) => el.outerHTML),
  );

export default missedTargets;

import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { useApp } from '../../Context/AppContext';

export default function GlobalSearchHighlighter() {
  const { searchQuery } = useApp();
  const location = useLocation();

  useEffect(() => {
    const container = document.querySelector('main');
    if (!container) return;

    container.querySelectorAll('mark.search-highlight').forEach((mark) => {
      const parent = mark.parentNode;
      parent.replaceChild(document.createTextNode(mark.textContent), mark);
      parent.normalize();
    });

    if (!searchQuery || !searchQuery.trim()) return;

    const regex = new RegExp(`(${searchQuery})`, 'gi');

    const walker = document.createTreeWalker(container, NodeFilter.SHOW_TEXT, {
      acceptNode(node) {
        if (!node.textContent.trim()) return NodeFilter.FILTER_REJECT;
        if (node.parentElement.closest('mark.search-highlight')) return NodeFilter.FILTER_REJECT;
        return NodeFilter.FILTER_ACCEPT;
      },
    });

    const matchedNodes = [];
    let node;
    while ((node = walker.nextNode())) {
      regex.lastIndex = 0;
      if (regex.test(node.textContent)) {
        matchedNodes.push(node);
      }
    }

    matchedNodes.forEach((textNode) => {
      const span = document.createElement('span');
      regex.lastIndex = 0;
      span.innerHTML = textNode.textContent.replace(
        regex,
        '<mark class="search-highlight">$1</mark>'
      );
      textNode.parentNode.replaceChild(span, textNode);
    });
  }, [searchQuery, location.pathname]);

  return null;
}

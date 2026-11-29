// Single place for third-party imports (Preact + htm: no build step needed).
import { h, render } from 'https://esm.sh/preact@10.24.3';
import { useState, useEffect, useMemo, useRef } from 'https://esm.sh/preact@10.24.3/hooks';
import htm from 'https://esm.sh/htm@3.1.1';

export const html = htm.bind(h);
export { h, render, useState, useEffect, useMemo, useRef };

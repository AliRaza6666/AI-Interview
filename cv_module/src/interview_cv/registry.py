"""A small, generic ``name -> object`` registry.

This file has no computer-vision dependencies on purpose: the same pattern (and this
file, copied or moved to a shared package) can back other swappable components of the
platform later, e.g. speech-to-text or voice models, so that choosing an implementation
is a matter of changing a name in configuration rather than editing code.
"""

from __future__ import annotations

from typing import Callable, Generic, Iterator, Optional, TypeVar, overload

T = TypeVar("T")


class Registry(Generic[T]):
    """Maps unique names to objects (factories, specs, ...).

    >>> backends = Registry[type]("face backend")
    >>> @backends.register("my-face-model")
    ... class MyFace: ...
    >>> backends.get("my-face-model") is MyFace
    True
    """

    def __init__(self, kind: str):
        self.kind = kind
        self._items: dict[str, T] = {}

    @overload
    def register(self, name: str, item: T, *, replace: bool = False) -> T: ...

    @overload
    def register(self, name: str, item: None = None, *, replace: bool = False) -> Callable[[T], T]: ...

    def register(self, name: str, item: Optional[T] = None, *, replace: bool = False):
        """Register ``item`` under ``name``; usable directly or as a decorator.

        Registering a different object under an existing name raises unless ``replace=True``.
        """

        def _add(obj: T) -> T:
            if not name:
                raise ValueError(f"{self.kind} name must not be empty")
            existing = self._items.get(name)
            if existing is not None and existing is not obj and not replace:
                raise ValueError(f"{self.kind} '{name}' is already registered (pass replace=True to override)")
            self._items[name] = obj
            return obj

        return _add(item) if item is not None else _add

    def unregister(self, name: str) -> None:
        self._items.pop(name, None)

    def get(self, name: str) -> T:
        try:
            return self._items[name]
        except KeyError:
            available = ", ".join(self.names()) or "none"
            raise KeyError(f"unknown {self.kind} '{name}'. Available: {available}") from None

    def names(self) -> list[str]:
        return sorted(self._items)

    def items(self) -> list[tuple[str, T]]:
        return sorted(self._items.items())

    def __contains__(self, name: object) -> bool:
        return name in self._items

    def __iter__(self) -> Iterator[str]:
        return iter(self.names())

    def __len__(self) -> int:
        return len(self._items)

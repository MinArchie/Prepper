import type { CoreTopic } from './types';

export const OOP: CoreTopic = {
  id: 'oop',
  name: 'OOP: SOLID & Patterns',
  glyph: '🧱',
  oneLiner: 'Five principles and two patterns, each with a one-line example.',
  estMinutes: 45,
  priority: 2,
  why: 'Explicitly on their list, asked almost verbatim, and genuinely crammable. Highest return per minute of anything here.',
  sections: [
    {
      id: 'four-pillars',
      title: 'The four pillars (warm-up)',
      body: `Before SOLID, they may open with the basics. Have one crisp line and one example each — don't over-talk these.

**Encapsulation** — bundle data with the methods that operate on it, and hide the internals. A \`BankAccount\` exposes \`deposit()\` and \`withdraw()\`, never a public \`balance\` you can set to a million.

**Abstraction** — expose *what* something does, hide *how*. You call \`send()\` on a \`Notifier\`; you don't care that it opens an SMTP socket.

**Inheritance** — a subclass reuses and specialises a parent. \`SavingsAccount extends Account\`.

**Polymorphism** — one interface, many implementations. \`for n in notifiers: n.send(msg)\` works whether each is email, SMS, or push.

### The follow-up that catches people

> "Encapsulation and abstraction sound the same. What's the difference?"

Abstraction is about **design** — deciding what to expose. Encapsulation is about **implementation** — enforcing that decision with access modifiers. Abstraction hides complexity, encapsulation hides data.

> "Overloading vs overriding?"

**Overloading** — same method name, different parameters, resolved at *compile* time. Same class.
**Overriding** — subclass replaces a parent's method, same signature, resolved at *runtime*. This is what enables polymorphism.

Note if asked: Python doesn't support true overloading — a second \`def\` with the same name just replaces the first. You use default arguments or \`functools.singledispatch\` instead. Knowing that reads as real understanding rather than memorised Java.`,
    },
    {
      id: 'solid',
      title: 'SOLID — five principles',
      body: `Learn the expansion, a one-line meaning, and one example. That's what gets asked.

### S — Single Responsibility

**A class should have one reason to change.**

\`\`\`python
# Bad: two reasons to change — report format AND storage
class Report:
    def generate(self): ...
    def save_to_db(self): ...

# Good: split them
class Report:
    def generate(self): ...

class ReportRepository:
    def save(self, report): ...
\`\`\`

The phrase "one reason to change" is better than "does one thing" — a class can do several things that all change together for the same reason.

### O — Open/Closed

**Open for extension, closed for modification.**

Adding a new payment method shouldn't mean editing a working \`if/elif\` chain that already handles four others. Add a new class instead.

\`\`\`python
# Bad: every new type edits this function
def pay(kind, amount):
    if kind == "card": ...
    elif kind == "upi": ...

# Good: new types are new classes, this code never changes
class PaymentMethod(ABC):
    @abstractmethod
    def pay(self, amount): ...

class UPI(PaymentMethod):
    def pay(self, amount): ...
\`\`\`

### L — Liskov Substitution

**A subclass must be usable anywhere its parent is, without surprises.**

The classic violation: \`Square extends Rectangle\`. Setting width on a Rectangle shouldn't change its height — but a Square must. Code written against Rectangle breaks when handed a Square.

Practical test: if you override a method and it throws \`NotImplementedError\`, or tightens what inputs it accepts, you've broken Liskov.

### I — Interface Segregation

**Many small interfaces beat one fat one.**

Don't force a class to implement methods it doesn't need. A \`Printer\` interface with \`print()\`, \`scan()\`, \`fax()\` forces a basic printer to stub out two of them. Split into \`Printable\`, \`Scannable\`, \`Faxable\`.

### D — Dependency Inversion

**Depend on abstractions, not concrete classes.**

\`\`\`python
# Bad: OrderService is welded to MySQL
class OrderService:
    def __init__(self):
        self.db = MySQLDatabase()

# Good: it accepts anything that satisfies the interface
class OrderService:
    def __init__(self, db: Database):
        self.db = db
\`\`\`

This is what makes testing possible — you pass a fake \`Database\` in tests. That's the practical benefit to name if asked "why bother?".

**Dependency Inversion vs Dependency Injection:** inversion is the *principle* (depend on abstractions). Injection is one *technique* for achieving it (pass dependencies in rather than constructing them inside). Interviewers like this distinction.`,
    },
    {
      id: 'singleton',
      title: 'Singleton pattern',
      body: `**One instance, globally accessible, created lazily.**

Use cases to name: configuration object, logger, database connection pool. Anything where a second instance would be wasteful or actively wrong.

\`\`\`python
class Config:
    _instance = None

    def __new__(cls):
        if cls._instance is None:
            cls._instance = super().__new__(cls)
            cls._instance._load()
        return cls._instance

    def _load(self):
        self.db_url = "postgres://..."


a = Config()
b = Config()
assert a is b        # same object
\`\`\`

### The Python-specific answer that scores

A module in Python **is already a singleton** — it's imported once and cached in \`sys.modules\`. So idiomatic Python usually just uses a module-level object rather than the \`__new__\` dance.

\`\`\`python
# config.py
db_url = "postgres://..."
# every importer shares this
\`\`\`

Saying that shows you know the pattern *and* when not to reach for it.

### The criticisms — be ready

They may push back, because Singleton is the most-criticised pattern:

- **It's global state**, with all the usual problems — hidden coupling, hard to reason about.
- **It makes testing hard.** You can't easily substitute a fake, and state leaks between tests.
- **Thread safety.** The naive version above has a race: two threads can both see \`_instance is None\`. Fix with a lock, or initialise eagerly at import.

A good closing line: *"I'd usually prefer passing a single shared instance in via dependency injection — same effect, but explicit and testable."*`,
    },
    {
      id: 'factory',
      title: 'Factory pattern',
      body: `**Decouple object creation from the code that uses the object.**

The caller says *what* it wants, not *how* to build it. Adding a new type doesn't touch the calling code — which is Open/Closed in practice.

\`\`\`python
class AuthStrategy(ABC):
    @abstractmethod
    def authenticate(self, request): ...

class JWTAuth(AuthStrategy):
    def authenticate(self, request): ...

class OAuthAuth(AuthStrategy):
    def authenticate(self, request): ...

class APIKeyAuth(AuthStrategy):
    def authenticate(self, request): ...


class AuthFactory:
    _registry = {"jwt": JWTAuth, "oauth": OAuthAuth, "apikey": APIKeyAuth}

    @staticmethod
    def create(kind: str) -> AuthStrategy:
        try:
            return AuthFactory._registry[kind]()
        except KeyError:
            raise ValueError(f"Unknown auth strategy: {kind}")


# The caller never mentions a concrete class.
auth = AuthFactory.create(config.auth_mode)
auth.authenticate(request)
\`\`\`

Authentication strategies are a strong example to use, because it's a real problem rather than the usual \`Animal\`/\`Dog\`/\`Cat\` textbook one. If you've worked with pluggable auth or authorization providers, say so — a pattern tied to something you actually built lands far better than a generic example.

### Factory Method vs Abstract Factory

Only if pushed:

- **Factory Method** — a method (often on a base class) that subclasses override to decide which object to create. One product.
- **Abstract Factory** — an object that creates *families* of related products. E.g. a \`UIFactory\` producing a matching \`Button\` and \`Checkbox\` for each OS.

What's shown above is technically a **Simple Factory** — not one of the original Gang of Four patterns, but by far the most commonly used and the one people mean in interviews. Say "simple factory" and you sound precise rather than wrong.

### Why it beats a big if/else

- New types are added without editing existing, working code
- Creation logic lives in one place instead of being copy-pasted
- The caller depends on the interface, not the implementations — which is Dependency Inversion`,
    },
    {
      id: 'other-patterns',
      title: 'Three more, briefly',
      body: `They asked for Singleton and Factory specifically. These three are the most likely follow-ups — one line each is enough.

**Observer** — objects subscribe to an event and get notified when it fires. Every event listener, pub/sub system, and React state update is this.

**Strategy** — swap an algorithm at runtime by passing a different object. Sorting with different comparators; picking a compression method. Very close to the Factory example above; the Factory *creates* the strategy, Strategy is the *shape* of what it creates.

**Decorator** — wrap an object to add behaviour without changing it. Python's \`@decorator\` syntax is literally this, and \`@cache\` is the example you already know from DP.

If asked "which pattern have you actually used?" — Decorator is almost certainly true for you if you've written any Python or used middleware in a web framework. Answer with something real rather than reciting the catalogue.`,
    },
  ],
  rapidFire: [
    { q: 'Expand SOLID.', a: 'Single Responsibility, Open/Closed, Liskov Substitution, Interface Segregation, Dependency Inversion.' },
    { q: 'Single Responsibility, in one line?', a: 'A class should have exactly one reason to change.' },
    { q: 'Open/Closed, in one line?', a: 'Open for extension, closed for modification — add new behaviour with new classes, not by editing working code.' },
    { q: 'Give the classic Liskov violation.', a: 'Square extending Rectangle. Setting width on a Rectangle must not change its height, but a Square has to — so code written for Rectangle breaks.' },
    { q: 'Interface Segregation, in one line?', a: "Many small, focused interfaces rather than one fat one — don't force a class to implement methods it doesn't need." },
    { q: 'Dependency Inversion vs Dependency Injection?', a: 'Inversion is the principle: depend on abstractions, not concretions. Injection is a technique for achieving it: pass dependencies in rather than constructing them inside.' },
    { q: 'What is a Singleton and when would you use one?', a: 'One instance, globally accessible, lazily created. Config, logger, connection pool.' },
    { q: "What's the main criticism of Singleton?", a: "It's global state — hidden coupling, hard to test, and the naive implementation isn't thread-safe." },
    { q: 'Why is Singleton less necessary in Python?', a: 'Modules are already singletons — imported once and cached in sys.modules — so a module-level object usually suffices.' },
    { q: 'What problem does the Factory pattern solve?', a: 'It decouples object creation from use, so adding a new type does not require editing the calling code.' },
    { q: 'Factory Method vs Abstract Factory?', a: 'Factory Method: subclasses decide which single product to create. Abstract Factory: creates families of related products that must match.' },
    { q: 'Name the four pillars of OOP.', a: 'Encapsulation, abstraction, inheritance, polymorphism.' },
    { q: 'Abstraction vs encapsulation?', a: 'Abstraction is design — deciding what to expose. Encapsulation is implementation — enforcing it by hiding data.' },
    { q: 'Overloading vs overriding?', a: 'Overloading: same name, different parameters, resolved at compile time, same class. Overriding: subclass replaces a parent method, same signature, resolved at runtime.' },
    { q: 'Does Python support method overloading?', a: 'Not truly — a later def with the same name replaces the earlier one. Use default arguments, *args, or functools.singledispatch.' },
    { q: 'Composition vs inheritance — which is preferred and why?', a: 'Composition. Inheritance couples you to the parent’s implementation and is fixed at compile time; composition can be swapped at runtime and avoids fragile hierarchies.' },
    { q: 'What is polymorphism, practically?', a: 'One interface, many implementations — calling the same method on different objects and each does the right thing for its type.' },
    { q: 'Which pattern is Python’s @decorator syntax?', a: 'The Decorator pattern — wrapping an object or function to add behaviour without modifying it.' },
  ],
};

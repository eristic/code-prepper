# Runs inside Pyodide. Writes the candidate's files and the hidden tests to a
# scratch folder, runs each test on its own, and returns the outcome as JSON.
import importlib
import io
import json
import os
import shutil
import sys
import traceback
import unittest

WORK = "/work"
sys.dont_write_bytecode = True


def _describe_error(exc_type, exc, tb):
    """One line for the exception plus where it happened in the candidate's code."""
    where = ""
    for frame in traceback.extract_tb(tb):
        name = os.path.basename(frame.filename)
        if frame.filename.startswith(WORK) and not name.startswith("_test_level"):
            where = f" ({name}, line {frame.lineno})"
    if exc_type is NotImplementedError and not str(exc):
        return f"NotImplementedError: this method is not implemented yet{where}"
    return f"{exc_type.__name__}: {exc}{where}"


class _Collector(unittest.TestResult):
    def __init__(self):
        super().__init__()
        self.status = "pass"
        self.message = None

    def addFailure(self, test, err):
        self.status = "fail"
        self.message = str(err[1])

    def addError(self, test, err):
        self.status = "error"
        self.message = _describe_error(*err)


def _cases(suite):
    for item in suite:
        if isinstance(item, unittest.TestSuite):
            yield from _cases(item)
        else:
            yield item


def run(payload_json):
    payload = json.loads(payload_json)
    shutil.rmtree(WORK, ignore_errors=True)
    os.makedirs(WORK)
    if WORK not in sys.path:
        sys.path.insert(0, WORK)

    modules = []
    for name, src in payload["files"].items():
        with open(os.path.join(WORK, name), "w") as f:
            f.write(src)
        if name.endswith(".py"):
            modules.append(name[:-3])
    for t in payload["tests"]:
        with open(os.path.join(WORK, f"_test_level{t['level']}.py"), "w") as f:
            f.write(t["src"])

    for name in list(sys.modules):
        if name in modules or name.startswith("_test_level"):
            del sys.modules[name]
    importlib.invalidate_caches()

    out = io.StringIO()
    old_stdout, old_stderr = sys.stdout, sys.stderr
    sys.stdout = sys.stderr = out
    results = []
    fatal = None
    try:
        for name in modules:
            try:
                importlib.import_module(name)
            except BaseException:
                lines = traceback.format_exc().strip().splitlines()
                # Keep the part of the traceback that points at the candidate's file.
                start = next((i for i, l in enumerate(lines) if WORK in l), 0)
                fatal = "\n".join(lines[start:]).replace(WORK + "/", "")
                break
        if fatal is None:
            for t in payload["tests"]:
                module = importlib.import_module(f"_test_level{t['level']}")
                suite = unittest.defaultTestLoader.loadTestsFromModule(module)
                for case in _cases(suite):
                    collector = _Collector()
                    case.run(collector)
                    results.append({
                        "level": t["level"],
                        "name": case.shortDescription() or case._testMethodName,
                        "status": collector.status,
                        "message": collector.message,
                    })
    finally:
        sys.stdout, sys.stderr = old_stdout, old_stderr
    return json.dumps({"results": results, "output": out.getvalue(), "fatal": fatal})
